<?php

namespace Rekhu\Assistant\Runtime;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Rekhu\Assistant\Card;
use Rekhu\Assistant\Catalogue\Actions;
use Rekhu\Assistant\Catalogue\Pages;
use Rekhu\Assistant\Events\AnswerCompleted;
use Rekhu\Assistant\Http\Requests\ChatRequest;
use Rekhu\Assistant\RekhuAssistant;

/**
 * One turn of the conversation: the user's words (or their click on a confirm button) in, the model's answer out, with
 * the actions, pages and help it used along the way. Events are handed to $emit as they happen:
 *   text {text}  ·  step {label}  ·  card {kind: page|confirm|done|failed|file, or the app's own kind with its data}  ·  debug {action, input, ok, …}
 * When the answer is done, AnswerCompleted carries what it used (model, tokens, calls, actions) for the app's own charging.
 * Every question, action and answer is written to the chat log; debug events go only to signed-in users, and only
 * when debug is on (by default in the local environment).
 */
class Turn
{
    public const RESULT_LIMIT = 30000;

    /** What the model is told when its answer reached the length limit: the actions in it were cut and none ran. */
    public const CUT_OFF = 'Your last answer reached its length limit and was cut off, so none of the actions in it ran. Go on in smaller steps: fewer actions in one answer, or shorter text.';

    private array $actions;

    private array $pages;

    private array $help;

    private bool $debug;

    private ?string $userRef;

    private ?string $scope;

    /** The web lookups this chat may make (config web, or its scope's), and how many this answer made. */
    private array $web;

    private int $lookups = 0;

    /** Rekhu's knowers the app installed with rekhu/core (Seshat, Rekhu Machines), as tools. */
    private array $knowers;

    /** The language the user's browser reads (the widget sends it), for the texts on the knowers' cards. */
    private ?string $locale = null;

    /** What this answer used, for AnswerCompleted. */
    /** The confirming actions that were asked once for their missing sentence in this turn. */
    private array $askedAgain = [];

    private array $used = ['model' => null, 'input' => 0, 'output' => 0, 'cache_read' => 0, 'cache_write' => 0, 'actions' => [], 'action_usage' => []];

    /** $visitor: the anonymous id of a visitor in the public chat; they have no user and only the guest actions. */
    public function __construct(private Request $request, private Conversation $conversation, private Closure $emit, private ?string $visitor = null)
    {
        $user = $visitor === null ? $request->user() : null;
        $this->scope = Scopes::from($request);
        $this->web = Web::settings($this->scope, $visitor !== null);
        $this->knowers = Knowers::installed($visitor !== null);
        // a chat of its own (scope) has only the actions it names
        $this->actions = Scopes::filter(Actions::for($user), $this->scope);
        $this->pages = Pages::for($user);
        $this->help = Help::topics();
        $this->userRef = $user ? (string) $user->getAuthIdentifier() : null;
        $this->debug = $visitor === null && (bool) (config('rekhu-assistant.debug') ?? app()->environment('local'));
    }

    /**
     * Returns the id of the answer when it has words the user sees, else null. $files: the ids of the attachments the
     * user sent with this message (Attachments::accept).
     */
    public function turn(string $text, ?string $confirm = null, ?string $browser = null, array $files = []): ?string
    {
        $this->locale = $browser;
        $started = hrtime(true);
        if ($confirm !== null) {
            $this->confirmed($confirm);
        } else {
            $this->conversation->messages[] = array_filter(['role' => 'user', 'content' => Str::limit(trim($text), ChatRequest::maxMessage($this->visitor !== null), ''), 'id' => $this->conversation->nextId(), 'attachments' => $files ?: null], fn ($v) => $v !== null);
            ChatLog::question($this->conversation, trim($text), $this->userRef, $this->visitor);
        }
        $answer = $this->conversation->nextId();
        $user = $this->visitor === null ? $this->request->user() : null;
        $platform = new Platform($user, $this->conversation->id, $this->visitor);
        $system = Prompt::system($user, $this->pages, $this->help, $browser, $this->visitor !== null, Scopes::instructions($this->scope), Web::prompt($this->web), Knowers::prompt($this->knowers));
        $model = RekhuAssistant::model($user, $this->request, $this->scope);
        $tools = $this->tools();
        $steps = $this->visitor === null ? (int) config('rekhu-assistant.max_steps', 8) : (int) config('rekhu-assistant.guests.max_steps', 4);

        $stop = null;
        $chars = 0;
        $calls = 0;
        $failed = true;
        try {
            for ($step = 0; $step < $steps; $step++) {
                $calls++;
                $message = $platform->message([
                    'model' => $model,
                    'max_tokens' => (int) config('rekhu-assistant.max_tokens', 16000),
                    'system' => $system,
                    'tools' => $tools,
                    'messages' => self::cached($this->conversation->forModel()),
                ], fn ($delta) => ($this->emit)(['type' => 'text', 'text' => $delta]));
                $stop = $message['stop_reason'];
                $content = $message['content'];
                $this->count($message);
                if ($stop === 'max_tokens') {
                    // an action cut off halfway never runs: the answer keeps its text, and the model goes on in smaller steps
                    $content = array_values(array_filter($content, fn ($block) => ($block['type'] ?? '') !== 'tool_use'));
                }
                if (array_filter($content, fn ($block) => in_array($block['type'] ?? '', ['text', 'tool_use'], true))) {
                    $this->conversation->messages[] = ['role' => 'assistant', 'content' => $content, 'id' => $answer];
                }
                $chars += array_sum(array_map(fn ($block) => ($block['type'] ?? '') === 'text' ? mb_strlen((string) $block['text']) : 0, $content));
                if ($stop === 'max_tokens') {
                    $this->conversation->report(self::CUT_OFF);

                    continue;
                }
                if ($stop !== 'tool_use') {
                    break;
                }
                $results = [];
                foreach ($message['content'] as $block) {
                    if (($block['type'] ?? '') !== 'tool_use') {
                        continue;
                    }
                    $started = hrtime(true);
                    $outcome = $this->call($block['name'], (array) $block['input']);
                    $this->trace($block['name'], array_diff_key((array) $block['input'], isset($this->actions[$block['name']]) && ! self::ownsSaid($this->actions[$block['name']]) ? [self::SAID => true] : []), $outcome, $started);
                    $results[] = [
                        'type' => 'tool_result',
                        'tool_use_id' => $block['id'],
                        'content' => Shape::json(Shape::fit($outcome['ok'] ? $outcome['result'] : array_filter(['error' => $outcome['error'], 'errors' => $outcome['errors'] ?? null]), self::RESULT_LIMIT)),
                    ] + ($outcome['ok'] ? [] : ['is_error' => true]);
                }
                $this->conversation->messages[] = ['role' => 'user', 'content' => $results];
            }
            if (in_array($stop, ['tool_use', 'max_tokens'], true)) {
                // the steps of one answer ran out before the work was done: the user reads where it stopped and how to go on
                $said = __('rekhu-assistant::messages.too_big');
                ($this->emit)(['type' => 'text', 'text' => ($chars > 0 ? "\n\n" : '').$said]);
                $this->conversation->messages[] = ['role' => 'assistant', 'content' => [['type' => 'text', 'text' => $said]], 'id' => $answer];
                $chars += mb_strlen($said);
            }
            $this->conversation->save();
            ChatLog::answer($this->conversation, $calls, $chars, $stop, $this->userRef, $this->visitor);
            $failed = false;

            return $this->conversation->answered($answer) ? $answer : null;
        } finally {
            // every answer that reached the model is reported, also one that broke off: those calls were made
            if ($calls > 0) {
                AnswerCompleted::dispatch($user, $this->visitor, $this->visitor !== null ? RekhuAssistant::visitors() : RekhuAssistant::tenant($user),
                    $this->conversation->id, $failed ? null : ($this->conversation->answered($answer) ? $answer : null), $this->scope,
                    $this->used['model'] ?? $model, $this->used['input'], $this->used['output'], $this->used['cache_read'], $this->used['cache_write'],
                    $calls, $this->used['actions'], $stop, (int) round((hrtime(true) - $started) / 1e6), $failed, $this->used['action_usage']);
            }
        }
    }

    /** What one model call used, added to the answer's. */
    private function count(array $message): void
    {
        $u = (array) ($message['usage'] ?? []);
        $this->used['model'] = $message['model'] ?? $this->used['model'];
        $this->used['input'] += (int) ($u['input_tokens'] ?? 0);
        $this->used['output'] += (int) ($u['output_tokens'] ?? 0);
        $this->used['cache_read'] += (int) ($u['cache_read_input_tokens'] ?? 0);
        $this->used['cache_write'] += (int) ($u['cache_creation_input_tokens'] ?? 0);
    }

    /** The action in the chat log, and for a developer in debug mode under the answer: its input, outcome and time. */
    private function trace(string $name, array $input, array $outcome, int $started): void
    {
        $ms = (int) round((hrtime(true) - $started) / 1e6);
        ChatLog::action($this->conversation, $name, $input, $outcome, $ms, $this->userRef, $this->visitor);
        if (! $this->debug) {
            return;
        }
        ($this->emit)(array_filter([
            'type' => 'debug',
            'action' => $name,
            'input' => (object) $input,
            'ok' => $outcome['ok'],
            'ms' => $ms,
            'error' => $outcome['ok'] ? null : $outcome['error'],
            'errors' => $outcome['ok'] ? null : ($outcome['errors'] ?? null),
            'result' => $outcome['ok'] ? Str::limit(Shape::json(Shape::fit($outcome['result'], self::RESULT_LIMIT)), 2000) : null,
        ], fn ($v) => $v !== null));
    }

    /** The user clicked confirm: the action runs now with exactly the input they saw, and the model is told the outcome. */
    private function confirmed(string $id): void
    {
        $pending = $this->conversation->pending[$id] ?? null;
        unset($this->conversation->pending[$id]);
        $action = $pending ? ($this->actions[$pending['tool']] ?? null) : null;
        if (! $action) {
            $this->conversation->report('I clicked confirm, but that action is no longer available.');

            return;
        }
        ($this->emit)(['type' => 'step', 'label' => $action['label'] ?? __('rekhu-assistant::messages.working')]);
        $started = hrtime(true);
        $outcome = $this->usageOf($pending['tool'], Dispatcher::run($action, $pending['input'], $this->request, $this->conversation, $this->emit));
        $this->trace($pending['tool'], $pending['input'], $outcome, $started);
        $this->card($action, $outcome);
        $this->conversation->report('I confirmed "'.$action['description'].'". '
            .($outcome['ok'] ? 'It ran. The result: '.Shape::json(Shape::fit($outcome['result'], self::RESULT_LIMIT))
                : 'It failed: '.json_encode(array_filter(['error' => $outcome['error'], 'errors' => $outcome['errors'] ?? null]), JSON_UNESCAPED_UNICODE)));
    }

    /** The input every confirming action takes besides its own: the assistant's plain sentence for the confirm card. */
    private const SAID = 'what_will_happen';

    /** Whether the action has an input of its own under the sentence's name: it then keeps it, and its card has no sentence. */
    private static function ownsSaid(array $action): bool
    {
        return isset(((array) ($action['schema']['properties'] ?? []))[self::SAID]);
    }

    /** An action's input with the sentence the assistant writes for the user who confirms it; an action that has an input of that name keeps its own. */
    private static function withSaid(array $schema): array
    {
        if (isset(((array) ($schema['properties'] ?? []))[self::SAID])) {
            return $schema;
        }
        $schema['type'] = 'object';
        $schema['properties'] = (array) ($schema['properties'] ?? []) + [self::SAID => ['type' => 'string', 'description' => 'For the user, in their language: one or two plain sentences that say what this will do and for whom, with the names and words they know. Never ids, field names or codes. They read it on the confirm card.']];
        $schema['required'] = array_values(array_unique([...(array) ($schema['required'] ?? []), self::SAID]));

        return $schema;
    }

    private function call(string $name, array $input): array
    {
        $this->used['actions'][] = $name;
        if ($name === 'open_page') {
            return $this->openPage($input);
        }
        if ($name === 'web_read' && $this->web['enabled'] && $this->web['read']) {
            return $this->webRead($input);
        }
        if (Knowers::handles($name, $this->knowers)) {
            $user = $this->visitor === null ? $this->request->user() : null;

            return Knowers::call($name, $input, $user, $this->visitor !== null ? RekhuAssistant::visitors() : RekhuAssistant::tenant($user), $this->conversation, $this->emit, $this->locale);
        }
        if ($name === 'help') {
            ($this->emit)(['type' => 'step', 'label' => __('rekhu-assistant::messages.help')]);
            $found = Help::search((string) ($input['question'] ?? ''));

            return ['ok' => true, 'result' => $found ? ['topics' => $found] : ['topics' => [], 'note' => 'nothing in the help about this']];
        }
        $action = $this->actions[$name] ?? null;
        if (! $action) {
            return ['ok' => false, 'error' => 'there is no such action for this user'];
        }
        // what the assistant says the action will do is for the card, never for the action
        $said = '';
        if (! self::ownsSaid($action)) {
            $said = is_string($input[self::SAID] ?? null) ? trim($input[self::SAID]) : '';
            unset($input[self::SAID]);
        }
        if ($action['confirm']) {
            // a card without the sentence is not shown at once: the assistant is asked for it, once per action in a turn
            if ($said === '' && ! self::ownsSaid($action) && ! isset($this->askedAgain[$name])) {
                $this->askedAgain[$name] = true;

                return ['ok' => false, 'error' => 'Nothing was shown and nothing has happened: "'.self::SAID.'" is missing. Call the action again with the same input and that sentence: what it will do and for whom, in the user\'s language, with names and never ids.'];
            }
            $id = Conversation::confirmId($name, $input);
            $this->conversation->pending[$id] = ['tool' => $name, 'input' => $input];
            // an action that removes something shows what it will run with under the sentence: the user sees the real values, not only the assistant's words
            $shown = Shown::rows($action, $input, $this->visitor === null ? $this->request->user() : null, $said !== '' && $action['verb'] !== 'DELETE');
            ($this->emit)(array_filter(['type' => 'card', 'kind' => 'confirm', 'id' => $id, 'title' => $action['label'] ?? $action['description'], 'message' => $said], fn ($v) => $v !== '') + ['input' => (object) $shown, 'danger' => $action['verb'] === 'DELETE']);

            return ['ok' => true, 'result' => ['status' => 'needs_confirmation', 'note' => $said !== ''
                ? 'The user sees a confirm card with your description and a button. Nothing has happened yet. Do not describe the action again: at most one short line that they can confirm.'
                : 'The user sees a confirm card with a button, without a description from you. Nothing has happened yet. Say in one or two plain sentences what will happen and for whom, and that they can confirm.']];
        }
        ($this->emit)(['type' => 'step', 'label' => $action['label'] ?? __('rekhu-assistant::messages.working')]);
        $outcome = $this->usageOf($name, Dispatcher::run($action, $input, $this->request, $this->conversation, $this->emit));
        $this->card($action, $outcome);

        return $outcome;
    }

    /** One page read for the answer, inside the web lock: the sites, the lookups per answer and per user a day. */
    private function webRead(array $input): array
    {
        if (++$this->lookups > (int) $this->web['per_answer']) {
            return ['ok' => false, 'error' => 'no more web lookups in this answer: answer with what you have'];
        }
        if (! Web::allow($this->conversation->ownerKey(), $this->web)) {
            return ['ok' => false, 'error' => 'the web lookups for today are used up: say so and answer with what you have'];
        }
        ($this->emit)(['type' => 'step', 'label' => __('rekhu-assistant::messages.web')]);

        return Web::read((string) ($input['url'] ?? ''), $this->web);
    }

    private function openPage(array $input): array
    {
        $page = $this->pages[(string) ($input['page'] ?? '')] ?? null;
        if (! $page) {
            return ['ok' => false, 'error' => 'no such page for this user; pick one from the list'];
        }
        try {
            $url = ! empty($page['frontend']) ? $this->frontendUrl($page, (array) ($input['parameters'] ?? [])) : route($page['name'], (array) ($input['parameters'] ?? []));
        } catch (\Throwable $e) {
            return ['ok' => false, 'error' => 'the page needs: '.implode(', ', $page['parameters'])];
        }
        ($this->emit)(['type' => 'card', 'kind' => 'page', 'label' => (string) ($input['label'] ?? $page['label']), 'url' => $url]);

        return ['ok' => true, 'result' => ['status' => 'shown', 'note' => 'The user has a button to open it.']];
    }

    /** A front end's page: its address with the placeholders filled, at the front end's own URL. */
    private function frontendUrl(array $page, array $parameters): string
    {
        $missing = array_diff($page['parameters'], array_keys(array_filter($parameters, fn ($v) => $v !== null && $v !== '')));
        if ($missing) {
            throw new \InvalidArgumentException('missing '.implode(', ', $missing));
        }
        $path = preg_replace_callback('/\{(\w+)\??\}/', fn ($m) => rawurlencode((string) $parameters[$m[1]]), $page['uri']);
        $base = rtrim((string) (config('rekhu-assistant.pages.frontend.url') ?: config('app.url')), '/');

        return $base.$path;
    }

    private function card(array $action, array &$outcome): void
    {
        // the app's own cards (Card::make): drawn by its chat panel; the model is told they are shown, not their data
        if ($outcome['ok'] && is_array($outcome['result']) && isset($outcome['result'][Card::KEY])) {
            $kinds = [];
            foreach ((array) $outcome['result'][Card::KEY] as $card) {
                if (is_array($card) && isset($card['kind'])) {
                    ($this->emit)(['type' => 'card', 'kind' => (string) $card['kind'], 'data' => (object) ($card['data'] ?? [])] + (isset($card['title']) ? ['title' => (string) $card['title']] : []));
                    $kinds[] = (string) $card['kind'];
                }
            }
            unset($outcome['result'][Card::KEY]);
            $outcome['result']['cards_shown'] = $kinds;
            $outcome['result']['note'] = trim(($outcome['result']['note'] ?? '').' The user sees '.(count($kinds) === 1 ? 'a card' : 'cards').' with this: do not repeat it all, say what matters.');

            return;
        }
        // a file: a download button, whatever kind of action made it
        if ($outcome['ok'] && ($outcome['result']['status'] ?? null) === 'file' && isset($outcome['result']['url'], $outcome['result']['name'])) {
            ($this->emit)(['type' => 'card', 'kind' => 'file', 'title' => $action['label'] ?? $outcome['result']['name'], 'name' => $outcome['result']['name'], 'url' => $outcome['result']['url'], 'size' => $outcome['result']['size']]);

            return;
        }
        // reading needs no card: the answer says what was found
        if ($outcome['ok'] && $action['verb'] === 'GET') {
            return;
        }
        ($this->emit)($outcome['ok']
            ? array_filter(['type' => 'card', 'kind' => 'done', 'title' => $action['label'] ?? $action['description'], 'message' => $outcome['result']['message'] ?? null, 'url' => $outcome['result']['page'] ?? null])
            : ['type' => 'card', 'kind' => 'failed', 'title' => $action['label'] ?? $action['description'], 'message' => $outcome['error']]);
    }

    private function tools(): array
    {
        $tools = array_values(array_map(fn ($a) => ['name' => $a['name'], 'description' => $a['description'].($a['confirm'] ? ' (The user confirms before it runs.)' : ''), 'input_schema' => $a['confirm'] ? self::withSaid($a['schema']) : $a['schema']], $this->actions));
        if ($this->pages) {
            $tools[] = ['name' => 'open_page', 'description' => 'Gives the user a button that opens a page of the application. "page" is a name from the page list; "parameters" fills the {placeholders} in its address.', 'input_schema' => [
                'type' => 'object',
                'properties' => ['page' => ['type' => 'string', 'enum' => array_keys($this->pages)], 'parameters' => ['type' => 'object'], 'label' => ['type' => 'string', 'description' => 'The button text, short']],
                'required' => ['page'],
            ]];
        }
        if ($this->help) {
            $tools[] = ['name' => 'help', 'description' => 'Searches the application\'s help for how something works or how to do it.', 'input_schema' => [
                'type' => 'object', 'properties' => ['question' => ['type' => 'string']], 'required' => ['question'],
            ]];
        }

        // the internet, only as the app allows it (config web)
        return [...$tools, ...Knowers::tools($this->knowers), ...Web::tools($this->web)];
    }

    /** An action's own usage kept for AnswerCompleted, and taken off the outcome the assistant reads. */
    private function usageOf(string $name, array $outcome): array
    {
        foreach ((array) ($outcome['usage'] ?? []) as $u) {
            $this->used['action_usage'][] = ['action' => $name] + $u;
        }
        unset($outcome['usage']);

        return $outcome;
    }

    /** The whole conversation is sent every time; a cache mark on its last block makes it a cheap cache read next time. */
    private static function cached(array $messages): array
    {
        if (! $messages) {
            return $messages;
        }
        $last = array_pop($messages);
        $blocks = is_string($last['content']) ? [['type' => 'text', 'text' => $last['content']]] : $last['content'];
        $blocks[count($blocks) - 1]['cache_control'] = ['type' => 'ephemeral'];
        $messages[] = ['role' => $last['role'], 'content' => $blocks];

        return $messages;
    }
}
