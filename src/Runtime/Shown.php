<?php

namespace Rekhu\Assistant\Runtime;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Str;

/**
 * What a confirm card says the action will do, in words a user of the app reads: a label and a text per row. The
 * action's own summary when it has one (a Tool class's summary(), a route's "summary"); else its input without what
 * only the code needs: record ids, nested data written as text, and the app's codes by their names.
 */
class Shown
{
    /**
     * The card's rows, label => text, for this action and the input it will run with: the action's own summary, else
     * nothing when the assistant described the action on the card, else the input's fields.
     */
    public static function rows(array $action, array $input, ?Authenticatable $user, bool $described = false): array
    {
        $summary = self::summary($action, $input, $user);
        if ($summary !== null) {
            return self::texts($summary);
        }
        // the assistant's own sentence is on the card: the fields under it would say the same again, less well
        if ($described) {
            return [];
        }
        // the record in the address is named by the answer, not by its id
        $fields = isset($action['route']) ? array_diff_key($input, array_flip($action['route']->parameterNames())) : $input;
        $rows = [];
        foreach (self::texts(self::withoutIds($fields), true) as $field => $text) {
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

    /**
     * Each value as a text; a row with nothing to read is left out. With $named the rows are the action's own fields,
     * whose values may be codes of the app: those are shown by their name.
     */
    private static function texts(array $rows, bool $named = false): array
    {
        $out = [];
        foreach ($rows as $label => $value) {
            $text = self::text($value, $named ? (string) $label : null);
            if ($text !== null) {
                $out[$label] = $text;
            }
        }

        return $out;
    }

    /**
     * One value as a person reads it: yes or no, a list with commas, a code by its name; null when there is nothing
     * to read. Inside a record a yes or no says what it is about ("paid: yes"), since the record's own name is gone.
     */
    private static function text(mixed $value, ?string $field = null, bool $inside = false): string|int|float|null
    {
        if (is_bool($value)) {
            $answer = __('rekhu-assistant::messages.'.($value ? 'yes' : 'no'));

            return $inside && $field !== null ? self::label($field).': '.$answer : $answer;
        }
        if (is_int($value) || is_float($value)) {
            return $value;
        }
        if (is_array($value)) {
            $parts = [];
            foreach (array_is_list($value) ? $value : self::withoutIds($value) as $key => $item) {
                $parts[] = is_string($key) ? self::text($item, $key, true) : self::text($item, $field, $inside);
            }
            $parts = array_filter($parts, fn ($v) => $v !== null);

            return $parts ? implode(', ', $parts) : null;
        }
        $text = trim((string) ($value ?? ''));
        if ($text === '') {
            return null;
        }

        return $field !== null ? self::named($field, $text) : $text;
    }

    /**
     * A field's value by the name the app gives it: its validation language line (validation.values.field.value),
     * else a code written in words ("left_knee_front" reads "left knee front"). Any other text stays as it is.
     */
    private static function named(string $field, string $value): string
    {
        $key = 'validation.values.'.$field.'.'.$value;
        if (trans()->has($key)) {
            return (string) __($key);
        }

        return preg_match('/^[a-z][a-z0-9]*(_[a-z0-9]+)+$/', $value) ? str_replace('_', ' ', $value) : $value;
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
