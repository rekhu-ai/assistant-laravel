<?php

declare(strict_types=1);

namespace Rekhu\Assistant\Tests\Feature;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Http;
use Rekhu\Assistant\Attributes\Tool as ToolAttribute;
use Rekhu\Assistant\Catalogue\Actions;
use Rekhu\Assistant\RekhuAssistant;
use Rekhu\Assistant\Tests\TestCase;
use Rekhu\Assistant\Tool;

final class ConfirmTest extends TestCase
{
    private array $queue = [];

    protected function setUp(): void
    {
        parent::setUp();
        ConfirmedController::$ran = [];
        RekhuAssistant::tools([BookTable::class, FreeTables::class, MarkSeen::class, MoveTable::class, BreakTable::class]);
        Http::fake(['rekhu.test/*' => fn () => Http::response(array_shift($this->queue) ?? '', 200, ['Content-Type' => 'text/event-stream'])]);
    }

    protected function defineRoutes($router): void
    {
        $router->get('/api/notes', [ConfirmedController::class, 'index'])->name('notes.index');
        $router->post('/api/notes', [ConfirmedController::class, 'store'])->name('notes.store');
        $router->put('/api/notes/{note}', [ConfirmedController::class, 'update'])->name('notes.update');
        $router->post('/api/notes/{note}/pin', [ConfirmedController::class, 'pin'])->name('notes.pin');
        $router->delete('/api/notes/{note}', [ConfirmedController::class, 'destroy'])->name('notes.destroy');
        $router->get('/api/notes/export', [ConfirmedController::class, 'export'])->name('notes.export');
        $router->post('/api/notes/share', [ConfirmedController::class, 'share'])->name('notes.share');
        $router->delete('/api/notes', [ConfirmedController::class, 'clear'])->name('notes.clear');
        $router->post('/api/notes/plan', [ConfirmedController::class, 'plan'])->name('notes.plan');
        $router->post('/api/notes/{note}/send', [ConfirmedController::class, 'send'])->name('notes.send');
    }

    public function test_every_action_that_changes_something_confirms_unless_it_says_false(): void
    {
        $confirm = array_map(fn ($a) => $a['confirm'], Actions::for($this->user()));

        $this->assertSame([
            'list_notes' => false,
            'add_note' => true,
            'change_note' => true,
            'pin_note' => false,
            'remove_note' => true,
            'export_notes' => true,
            'share_notes' => true,
            'remove_notes' => true,
            'plan_note' => true,
            'send_note' => true,
            'book_table' => true,
            'free_tables' => false,
            'mark_seen' => false,
            'move_table' => true,
            'break_table' => true,
        ], $confirm);
    }

    public function test_a_tool_class_is_a_read_only_when_it_says_so(): void
    {
        $actions = Actions::for($this->user());

        $this->assertSame('GET', $actions['free_tables']['verb']);
        $this->assertSame('POST', $actions['book_table']['verb']);
        $this->assertSame('POST', $actions['mark_seen']['verb']);
    }

    public function test_a_changing_route_runs_only_after_the_user_confirms(): void
    {
        $events = $this->ask('add_note', ['text' => 'Call the printer']);
        $card = collect($events)->firstWhere('kind', 'confirm');

        $this->assertSame([], ConfirmedController::$ran);
        $this->assertSame(['text' => 'Call the printer'], $card['input']);
        $this->assertFalse($card['danger']);
        $this->assertNull(collect($events)->firstWhere('kind', 'done'));
        Http::assertSent(fn ($r) => str_contains(json_encode($r['messages'] ?? []), 'needs_confirmation'));

        $done = $this->confirm($events, $card['id']);
        $this->assertSame(['store Call the printer'], ConfirmedController::$ran);
        $this->assertSame('Adding the note', collect($done)->firstWhere('kind', 'done')['title']);
        Http::assertSent(fn ($r) => str_contains(json_encode($r['messages'] ?? []), 'I confirmed') && str_contains(json_encode($r['messages'] ?? []), 'It ran.'));
    }

    public function test_confirm_false_runs_a_changing_route_at_once(): void
    {
        $events = $this->ask('pin_note', ['note' => '4'], true);

        $this->assertSame(['pin 4'], ConfirmedController::$ran);
        $this->assertNull(collect($events)->firstWhere('kind', 'confirm'));
        $this->assertNotNull(collect($events)->firstWhere('kind', 'done'));
    }

    public function test_a_read_runs_at_once_without_a_card(): void
    {
        $events = $this->ask('list_notes', [], true);

        $this->assertSame(['index'], ConfirmedController::$ran);
        $this->assertSame([], array_values(array_filter($events, fn ($e) => ($e['type'] ?? null) === 'card')));
    }

    public function test_a_delete_still_confirms_and_its_card_is_marked_as_danger(): void
    {
        $events = $this->ask('remove_note', ['note' => '9']);
        $card = collect($events)->firstWhere('kind', 'confirm');

        $this->assertSame([], ConfirmedController::$ran);
        $this->assertTrue($card['danger']);

        $this->confirm($events, $card['id']);
        $this->assertSame(['destroy 9'], ConfirmedController::$ran);
    }

    public function test_a_tool_class_that_changes_something_runs_after_the_user_confirms(): void
    {
        $events = $this->ask('book_table', ['seats' => 4]);
        $card = collect($events)->firstWhere('kind', 'confirm');

        $this->assertSame([], ConfirmedController::$ran);
        $this->assertSame('Booking a table', $card['title']);
        $this->assertSame(['seats' => 4], $card['input']);

        $done = collect($this->confirm($events, $card['id']))->firstWhere('kind', 'done');
        $this->assertSame(['book 4 for 7'], ConfirmedController::$ran);
        $this->assertSame('Booking a table', $done['title']);
        $this->assertSame('Table for 4 booked.', $done['message']);
    }

    public function test_a_tool_class_runs_at_once_when_it_reads_or_says_confirm_false(): void
    {
        $read = $this->ask('free_tables', [], true);
        $this->assertSame(['free'], ConfirmedController::$ran);
        $this->assertSame([], array_values(array_filter($read, fn ($e) => ($e['type'] ?? null) === 'card')));

        $changed = $this->ask('mark_seen', [], true);
        $this->assertSame(['free', 'seen'], ConfirmedController::$ran);
        $this->assertNull(collect($changed)->firstWhere('kind', 'confirm'));
        $this->assertNotNull(collect($changed)->firstWhere('kind', 'done'));
    }

    public function test_the_confirm_card_shows_no_record_ids_and_no_nested_data_as_code(): void
    {
        app('translator')->addLines(['validation.values.readers.omar_k' => 'Omar Khalil'], 'en');
        $input = ['notes' => [['id' => 3855, 'pinned' => false], ['id' => 3856]], 'reader_id' => 12, 'readers' => ['front_desk_team', 'omar_k', 'Sara'], 'tax_id' => 'NL001', 'customerID' => 44, 'nickname' => 'john_doe', 'notify' => true, 'dueDate' => '2026-12-20', 'place' => ['id' => 4, 'name' => 'Front desk', 'open' => false], 'remark' => ''];
        $events = $this->ask('share_notes', $input);
        $card = collect($events)->firstWhere('kind', 'confirm');

        $this->assertSame(['notes' => 'pinned: no', 'readers' => 'front desk team, Omar Khalil, Sara', 'tax id' => 'NL001', 'nickname' => 'john_doe', 'notify' => 'yes', 'due date' => '2026-12-20', 'place' => 'Front desk, open: no'], $card['input']);

        $this->confirm($events, $card['id']);
        $this->assertSame(['share 3855,3856 with 12'], ConfirmedController::$ran);
    }

    public function test_a_route_says_what_its_confirm_card_shows_with_a_summary(): void
    {
        $events = $this->ask('send_note', ['note' => '9', 'reader_id' => 12]);
        $card = collect($events)->firstWhere('kind', 'confirm');

        $this->assertSame(['Note' => 'Call the printer', 'To' => 'Reader 12 (asked by 7)'], $card['input']);

        $this->confirm($events, $card['id']);
        $this->assertSame(['send 9 to 12'], ConfirmedController::$ran);
    }

    public function test_a_tool_class_says_what_its_confirm_card_shows_with_summary(): void
    {
        $events = $this->ask('move_table', ['booking_id' => 31, 'seats' => 6]);
        $card = collect($events)->firstWhere('kind', 'confirm');

        $this->assertSame(['Booking' => 'Dinner for Sara Ali', 'Seats' => 6], $card['input']);
    }

    public function test_the_assistant_says_on_the_confirm_card_what_will_happen_and_the_action_never_gets_that_sentence(): void
    {
        $events = $this->ask('add_note', ['text' => 'Call the printer', 'what_will_happen' => 'I will add the note **Call the printer** for you.']);
        $card = collect($events)->firstWhere('kind', 'confirm');

        $this->assertSame('I will add the note **Call the printer** for you.', $card['message']);
        $this->assertSame([], $card['input']);
        Http::assertSent(function ($r) {
            $tools = collect(json_decode(json_encode($r['tools'] ?? []), true))->keyBy('name');

            return in_array('what_will_happen', $tools['add_note']['input_schema']['required'] ?? [], true) && ! isset($tools['list_notes']['input_schema']['properties']['what_will_happen']);
        });

        $this->confirm($events, $card['id']);
        $this->assertSame(['store Call the printer'], ConfirmedController::$ran);
    }

    public function test_rows_the_action_writes_itself_stay_under_the_sentence(): void
    {
        $events = $this->ask('send_note', ['note' => '9', 'reader_id' => 12, 'what_will_happen' => 'I will send the note to the reader.']);
        $card = collect($events)->firstWhere('kind', 'confirm');

        $this->assertSame('I will send the note to the reader.', $card['message']);
        $this->assertSame(['Note' => 'Call the printer', 'To' => 'Reader 12 (asked by 7)'], $card['input']);
    }

    public function test_an_action_that_removes_something_shows_its_real_values_under_the_sentence(): void
    {
        $events = $this->ask('remove_notes', ['folder' => 'archive', 'what_will_happen' => 'I will remove the notes of last week.']);
        $card = collect($events)->firstWhere('kind', 'confirm');

        $this->assertSame('I will remove the notes of last week.', $card['message']);
        $this->assertSame(['folder' => 'archive'], $card['input']);
        $this->assertTrue($card['danger']);
    }

    public function test_a_summary_that_fails_leaves_the_card_and_the_chat_standing(): void
    {
        $events = $this->ask('break_table', ['seats' => 2]);
        $card = collect($events)->firstWhere('kind', 'confirm');

        $this->assertSame(['seats' => 2], $card['input']);
        $this->assertNotNull(collect($events)->firstWhere('type', 'done'));
    }

    public function test_a_sentence_that_is_no_text_is_left_out_and_the_assistant_is_told_to_say_it(): void
    {
        $events = $this->ask('add_note', ['text' => 'Call', 'what_will_happen' => ['nested' => true]]);
        $card = collect($events)->firstWhere('kind', 'confirm');

        $this->assertArrayNotHasKey('message', $card);
        $this->assertSame(['text' => 'Call'], $card['input']);
        Http::assertSent(fn ($r) => str_contains(json_encode($r['messages'] ?? []), 'without a description from you'));
    }

    public function test_an_action_called_without_its_sentence_is_asked_again_before_any_card_shows(): void
    {
        $this->queue[] = $this->streamed([['type' => 'tool_use', 'id' => 'tu_a', 'name' => 'add_note', 'input' => ['text' => 'Call']]], 'tool_use');
        $this->queue[] = $this->streamed([['type' => 'tool_use', 'id' => 'tu_b', 'name' => 'add_note', 'input' => ['text' => 'Call', 'what_will_happen' => 'I will add the note "Call".']]], 'tool_use');
        $this->queue[] = $this->streamed([['type' => 'text', 'text' => 'You can confirm.']], 'end_turn');
        $events = $this->events($this->actingAs($this->user())->withHeaders($this->headers())->post('/rekhu/assistant/chat', ['message' => 'Please do it'])->streamedContent());
        $cards = collect($events)->where('kind', 'confirm')->values();

        $this->assertCount(1, $cards);
        $this->assertSame('I will add the note "Call".', $cards[0]['message']);
        Http::assertSent(fn ($r) => str_contains(json_encode($r['messages'] ?? []), 'Nothing was shown and nothing has happened'));
    }

    public function test_an_action_with_an_input_of_its_own_under_that_name_keeps_it(): void
    {
        $events = $this->ask('plan_note', ['what_will_happen' => 'the meeting moves']);
        $card = collect($events)->firstWhere('kind', 'confirm');

        $this->assertArrayNotHasKey('message', $card);
        $this->confirm($events, $card['id']);
        $this->assertSame(['plan the meeting moves'], ConfirmedController::$ran);
    }

    public function test_check_finds_a_summary_that_cannot_be_called(): void
    {
        config(['rekhu-assistant.actions.include' => ['notes.store' => ['description' => 'Adds a note for the user with the given text', 'name' => 'add_note', 'rules' => ['text' => 'required|string'], 'summary' => 'App\\Missing\\NoteSummary']]]);

        $this->artisan('rekhu:assistant:check', ['--no-run' => true])->expectsOutputToContain('Its summary cannot be called: there is no class App\\Missing\\NoteSummary.')->assertFailed();
    }

    public function test_check_refuses_record_ids_among_the_hidden_fields(): void
    {
        config(['rekhu-assistant.hidden' => ['cost_price', 'id', 'child_id']]);

        $this->artisan('rekhu:assistant:check', ['--no-run' => true])->expectsOutputToContain('The config hides id, child_id from the assistant')->assertFailed();
    }

    public function test_check_and_status_say_how_each_action_runs(): void
    {
        $this->artisan('rekhu:assistant:check', ['--no-run' => true])
            ->expectsOutputToContain('add_note  confirms')
            ->expectsOutputToContain('list_notes  reads')
            ->expectsOutputToContain('pin_note  changes at once')
            ->expectsOutputToContain('book_table  confirms')
            ->expectsOutputToContain('free_tables  reads');
    }

    /** One question the model answers by calling this action; the events of the answer. */
    private function ask(string $tool, array $input, bool $atOnce = false): array
    {
        $this->queue[] = $this->streamed([['type' => 'tool_use', 'id' => 'tu_'.count(ConfirmedController::$ran), 'name' => $tool, 'input' => $input]], 'tool_use');
        // without its sentence the action is asked for once more before a card shows: the model calls it again
        if (! $atOnce && ! is_string($input['what_will_happen'] ?? null)) {
            $this->queue[] = $this->streamed([['type' => 'tool_use', 'id' => 'tu_again_'.count(ConfirmedController::$ran), 'name' => $tool, 'input' => $input]], 'tool_use');
        }
        $this->queue[] = $this->streamed([['type' => 'text', 'text' => 'Here you go.']], 'end_turn');

        return $this->events($this->actingAs($this->user())->withHeaders($this->headers())->post('/rekhu/assistant/chat', ['message' => 'Please do it'])->streamedContent());
    }

    /** The user's click on the confirm card of an answer; the events of what follows. */
    private function confirm(array $events, string $id): array
    {
        $this->queue[] = $this->streamed([['type' => 'text', 'text' => 'Done.']], 'end_turn');

        return $this->events($this->actingAs($this->user())->withHeaders($this->headers())
            ->post('/rekhu/assistant/chat', ['confirm' => $id, 'conversation' => collect($events)->firstWhere('type', 'start')['conversation']])->streamedContent());
    }

    /** A streamed model answer with these content blocks. */
    private function streamed(array $blocks, string $stop): string
    {
        $events = [['type' => 'message_start', 'message' => ['content' => []]]];
        foreach ($blocks as $i => $block) {
            if ($block['type'] === 'text') {
                $events[] = ['type' => 'content_block_start', 'index' => $i, 'content_block' => ['type' => 'text', 'text' => '']];
                $events[] = ['type' => 'content_block_delta', 'index' => $i, 'delta' => ['type' => 'text_delta', 'text' => $block['text']]];
            } else {
                $events[] = ['type' => 'content_block_start', 'index' => $i, 'content_block' => ['type' => 'tool_use', 'id' => $block['id'], 'name' => $block['name'], 'input' => []]];
                $events[] = ['type' => 'content_block_delta', 'index' => $i, 'delta' => ['type' => 'input_json_delta', 'partial_json' => json_encode((object) $block['input'])]];
            }
            $events[] = ['type' => 'content_block_stop', 'index' => $i];
        }
        $events[] = ['type' => 'message_delta', 'delta' => ['stop_reason' => $stop]];
        $events[] = ['type' => 'message_stop'];

        return implode('', array_map(fn ($e) => 'event: '.$e['type']."\ndata: ".json_encode($e)."\n\n", $events));
    }
}

class ConfirmedController extends Controller
{
    /** @var list<string> what ran, in order */
    public static array $ran = [];

    #[ToolAttribute('Lists the notes of the user, newest first, with their text', name: 'list_notes')]
    public function index()
    {
        self::$ran[] = 'index';

        return response()->json(['data' => []]);
    }

    #[ToolAttribute('Adds a note for the user with the given text', name: 'add_note', rules: ['text' => 'required|string'], label: 'Adding the note', inputs: ['text' => 'The words of the note'])]
    public function store(Request $request)
    {
        self::$ran[] = 'store '.$request->input('text');

        return response()->json(['id' => 1]);
    }

    #[ToolAttribute('Changes the text of one note of the user', name: 'change_note', rules: ['text' => 'required|string'], inputs: ['text' => 'The new words'])]
    public function update(Request $request, string $note)
    {
        self::$ran[] = 'update '.$note;

        return response()->json(['id' => $note]);
    }

    #[ToolAttribute('Pins one note of the user to the top of the list', name: 'pin_note', confirm: false)]
    public function pin(string $note)
    {
        self::$ran[] = 'pin '.$note;

        return response()->json(['pinned' => $note]);
    }

    #[ToolAttribute('Removes one note of the user for good', name: 'remove_note')]
    public function destroy(string $note)
    {
        self::$ran[] = 'destroy '.$note;

        return response()->json(['removed' => $note]);
    }

    #[ToolAttribute('Shares notes of the user with readers', name: 'share_notes', rules: ['notes' => 'required|array', 'notes.*.id' => 'required|integer', 'notes.*.pinned' => 'boolean', 'reader_id' => 'required|integer', 'readers' => 'array', 'readers.*' => 'in:front_desk_team,omar_k,Sara,john_doe', 'tax_id' => 'nullable|string', 'customerID' => 'nullable|integer', 'nickname' => 'nullable|string', 'notify' => 'boolean', 'dueDate' => 'string', 'place' => 'array', 'remark' => 'nullable|string'])]
    public function share(Request $request)
    {
        self::$ran[] = 'share '.implode(',', array_column($request->input('notes'), 'id')).' with '.$request->input('reader_id');

        return response()->json(['shared' => true]);
    }

    #[ToolAttribute('Removes every note in a folder of the user', name: 'remove_notes', rules: ['folder' => 'required|string'])]
    public function clear(Request $request)
    {
        self::$ran[] = 'clear '.$request->input('folder');

        return response()->json(['removed' => true]);
    }

    #[ToolAttribute('Plans a note about what will happen', name: 'plan_note', rules: ['what_will_happen' => 'required|string'])]
    public function plan(Request $request)
    {
        self::$ran[] = 'plan '.$request->input('what_will_happen');

        return response()->json(['planned' => true]);
    }

    #[ToolAttribute('Sends one note of the user to a reader', name: 'send_note', rules: ['reader_id' => 'required|integer'], summary: NoteSummary::class)]
    public function send(Request $request, string $note)
    {
        self::$ran[] = 'send '.$note.' to '.$request->input('reader_id');

        return response()->json(['sent' => true]);
    }

    #[ToolAttribute('Sends all notes of the user to their email address', name: 'export_notes', confirm: true)]
    public function export()
    {
        self::$ran[] = 'export';

        return response()->json(['sent' => true]);
    }
}

class NoteSummary
{
    /** The rows of the confirm card for sending a note. */
    public function __invoke(array $input, $user): array
    {
        return ['Note' => 'Call the printer', 'To' => 'Reader '.$input['reader_id'].' (asked by '.$user->getAuthIdentifier().')'];
    }
}

class MoveTable extends Tool
{
    protected string $description = 'Changes the number of seats of a booking of the user';

    protected array $rules = ['booking_id' => 'required|integer', 'seats' => 'required|integer'];

    public function summary(array $input, $user): ?array
    {
        return ['Booking' => 'Dinner for Sara Ali', 'Seats' => $input['seats']];
    }

    public function handle(Request $request): array
    {
        return ['message' => 'Moved.'];
    }
}

class BreakTable extends Tool
{
    protected string $description = 'Marks a table as broken';

    protected array $rules = ['seats' => 'required|integer'];

    public function summary(array $input, $user): ?array
    {
        throw new \RuntimeException('the table is gone');
    }

    public function handle(Request $request): array
    {
        return ['message' => 'Marked.'];
    }
}

class BookTable extends Tool
{
    protected string $description = 'Books a table for the user for a number of seats';

    protected array $rules = ['seats' => 'required|integer'];

    protected array $inputs = ['seats' => 'How many people'];

    protected string|array|null $label = 'Booking a table';

    public function handle(Request $request): array
    {
        ConfirmedController::$ran[] = 'book '.$request->integer('seats').' for '.$request->user()->getAuthIdentifier();

        return ['message' => 'Table for '.$request->integer('seats').' booked.'];
    }
}

class FreeTables extends Tool
{
    protected string $description = 'The tables that are free tonight, with their seats';

    protected bool $readonly = true;

    public function handle(): array
    {
        ConfirmedController::$ran[] = 'free';

        return ['tables' => []];
    }
}

class MarkSeen extends Tool
{
    protected string $description = 'Marks the notifications of the user as seen';

    protected bool $confirm = false;

    public function handle(): array
    {
        ConfirmedController::$ran[] = 'seen';

        return ['seen' => true];
    }
}
