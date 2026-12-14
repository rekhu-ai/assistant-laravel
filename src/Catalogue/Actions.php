<?php

namespace Rekhu\Assistant\Catalogue;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\Route as Router;
use Illuminate\Support\Str;
use Rekhu\Assistant\Attributes\Tool;
use Rekhu\Assistant\RekhuAssistant;

/**
 * The actions of the app, as the user may use them: every route whose controller method carries #[Tool], the routes
 * the config adds (actions.include, by route name or "VERB uri"), the routes switched on in assistant/actions.php (the
 * scan's file), minus the routes the config blocks (actions.exclude,
 * name or uri patterns), whatever their attribute says; and the Tool classes, which the user is offered when their
 * authorize() says so.
 */
class Actions
{
    /**
     * name => ['name', 'description', 'confirm', 'route', 'schema'] for the user; "all" ignores what the user may do.
     * Without a user (a visitor in the public chat) only the actions marked guests: true, on routes without login.
     * An action that changes something (a route that is not a GET, a Tool class that is not $readonly) is confirmed by
     * the user first, unless it says confirm false; a Tool class counts as a GET when it only reads, else as a POST.
     */
    public static function for(?Authenticatable $user, bool $all = false): array
    {
        $out = [];
        $exclude = (array) config('rekhu-assistant.actions.exclude', []);
        foreach (Router::getRoutes()->getRoutes() as $route) {
            if ($exclude && (Str::is($exclude, (string) $route->getName()) || Str::is($exclude, $route->uri()))) {
                continue;
            }
            [$tool, $source] = self::tool($route);
            if (! $tool || (! $all && (! $user && ! $tool->guests || ! Routes::allows($route, $user)))) {
                continue;
            }
            $name = self::name($route, $tool);
            $verb = Routes::verb($route);
            $out[$name] = [
                'name' => $name,
                'description' => $tool->description,
                'label' => RekhuAssistant::translated($tool->label),
                'confirm' => $tool->confirm ?? Routes::changes($route),
                'verb' => $verb,
                'uri' => $route->uri(),
                'route' => $route,
                'schema' => Schema::of($route, $tool->rules, $user, $tool->inputs),
                'fields' => $tool->fields,
                'summary' => $tool->summary,
                'source' => $source,
            ];
        }

        foreach (Tools::classes() as $class) {
            $tool = app($class);
            $name = Str::limit(preg_replace('/[^a-zA-Z0-9_-]+/', '_', $tool->name()), 60, '');
            if (Str::is($exclude, $name) || ! $all && ! ($user ? $tool->authorize($user) : $tool->forGuests() && $tool->authorize(null))) {
                continue;
            }
            $out[$name] = [
                'name' => $name,
                'description' => $tool->description(),
                'label' => RekhuAssistant::translated($tool->label()),
                'confirm' => $tool->confirms(),
                'verb' => $tool->readsOnly() ? 'GET' : 'POST',
                'uri' => class_basename($class),
                'class' => $class,
                'schema' => Schema::of(null, $tool->rules(), $user, $tool->inputs()),
                'fields' => $tool->fields(),
                'source' => 'class',
            ];
        }

        return $out;
    }

    /**
     * The route's tool and where it comes from: the config (which wins), the #[Tool] attribute, or assistant/actions.php
     * (written by the scan); [null, null] for none.
     */
    private static function tool(Route $route): array
    {
        $include = (array) config('rekhu-assistant.actions.include', []);
        $entry = $include[(string) $route->getName()] ?? $include[Routes::verb($route).' '.$route->uri()] ?? null;
        if ($entry !== null) {
            $entry = is_string($entry) ? ['description' => $entry] : (array) $entry;
            if (! empty($entry['description'])) {
                return [new Tool(
                    description: (string) $entry['description'],
                    name: $entry['name'] ?? null,
                    confirm: $entry['confirm'] ?? null,
                    rules: is_string($entry['rules'] ?? null) ? $entry['rules'] : (array) ($entry['rules'] ?? []),
                    guests: (bool) ($entry['guests'] ?? false),
                    label: $entry['label'] ?? null,
                    inputs: (array) ($entry['inputs'] ?? []),
                    fields: (array) ($entry['fields'] ?? []),
                    summary: $entry['summary'] ?? null,
                ), 'config'];
            }
        }
        $tool = Routes::attribute($route, Tool::class);
        if ($tool) {
            return [$tool, 'attribute'];
        }
        // the scan's file, as the developer decided it: only entries that are on
        $tool = ActionsFile::tool($route);

        return [$tool, $tool ? 'file' : null];
    }

    /** Tool names the model sees: the attribute's, else the route name ("orders.reorder" → orders_reorder). */
    public static function name(Route $route, Tool $tool): string
    {
        $name = $tool->name ?: ($route->getName() ?: Str::of($route->getActionName())->afterLast('\\')->replace('@', '_')->snake());

        return Str::limit(preg_replace('/[^a-zA-Z0-9_-]+/', '_', (string) $name), 60, '');
    }
}
