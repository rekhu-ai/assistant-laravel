<?php

namespace Rekhu\Assistant\Runtime;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Str;

/**
 * What a confirm card says the action will do, in words a user of the app reads: a label and a text per row. The
 * action's own summary when it has one (a Tool class's summary(), a route's "summary"); else its input without what
 * only the code needs: record ids, and nested data written as text.
 */
class Shown
{
    /** The card's rows, label => text, for this action and the input it will run with. */
    public static function rows(array $action, array $input, ?Authenticatable $user): array
    {
        $summary = self::summary($action, $input, $user);
        if ($summary !== null) {
            return self::texts($summary);
        }
        // the record in the address is named by the answer, not by its id
        $fields = isset($action['route']) ? array_diff_key($input, array_flip($action['route']->parameterNames())) : $input;
        $rows = [];
        foreach (self::texts(self::withoutIds($fields)) as $field => $text) {
            $rows[self::label((string) $field)] = $text;
        }

        return $rows;
    }

    /** The rows the developer wrote for this action; null when the action has none. */
    private static function summary(array $action, array $input, ?Authenticatable $user): ?array
    {
        if (isset($action['class'])) {
            return app($action['class'])->summary($input, $user);
        }
        if (empty($action['summary'])) {
            return null;
        }

        return (array) app()->call($action['summary'], ['input' => $input, 'user' => $user]);
    }

    /** Each value as a text; a row with nothing to read is left out. */
    private static function texts(array $rows): array
    {
        $out = [];
        foreach ($rows as $label => $value) {
            $text = self::text($value);
            if ($text !== null) {
                $out[$label] = $text;
            }
        }

        return $out;
    }

    /** One value as a person reads it: yes or no, a list with commas; null when there is nothing to read. */
    private static function text(mixed $value): string|int|float|null
    {
        if (is_bool($value)) {
            return __('rekhu-assistant::messages.'.($value ? 'yes' : 'no'));
        }
        if (is_int($value) || is_float($value)) {
            return $value;
        }
        if (is_array($value)) {
            $parts = array_filter(array_map(fn ($v) => self::text($v), array_is_list($value) ? $value : self::withoutIds($value)), fn ($v) => $v !== null);

            return $parts ? implode(', ', $parts) : null;
        }
        $text = trim((string) ($value ?? ''));

        return $text === '' ? null : $text;
    }

    /** The fields without the ones that hold a record's id. */
    private static function withoutIds(array $fields): array
    {
        return array_filter($fields, fn ($key) => ! is_string($key) || ! preg_match('/^(id|ids|uuid)$|_(id|ids|uuid)$|[a-z](Id|Ids)$/', $key), ARRAY_FILTER_USE_KEY);
    }

    /** A field's name for the user: the app's own name for it when its validation language file has one. */
    private static function label(string $field): string
    {
        $key = 'validation.attributes.'.$field;

        return trans()->has($key) ? (string) __($key) : (string) Str::of($field)->snake(' ')->replace('_', ' ');
    }
}
