<?php

namespace Rekhu\Assistant\Runtime;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Str;
use Throwable;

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
            return self::texts($summary, null);
        }
        // the assistant's own sentence is on the card: the fields under it would say the same again, less well
        if ($described) {
            return [];
        }
        // the record in the address is named by the answer, not by its id
        $fields = isset($action['route']) ? array_diff_key($input, array_flip($action['route']->parameterNames())) : $input;
        $rows = [];
        foreach (self::texts(self::withoutIds($fields), (array) json_decode((string) json_encode($action['schema']['properties'] ?? []), true)) as $field => $text) {
            $rows[self::label((string) $field)] = $text;
        }

        return $rows;
    }

    /**
     * The rows the developer wrote for this action; null when the action has none. A summary that fails is reported
     * and left out: the card then shows what it shows without one, and the chat goes on.
     */
    private static function summary(array $action, array $input, ?Authenticatable $user): ?array
    {
        try {
            if (isset($action['class'])) {
                return app($action['class'])->summary($input, $user);
            }
            if (empty($action['summary'])) {
                return null;
            }

            return (array) app()->call($action['summary'], ['input' => $input, 'user' => $user]);
        } catch (Throwable $e) {
            report($e);

            return null;
        }
    }

    /**
     * Each value as a text; a row with nothing to read is left out. With $properties the rows are the action's own
     * fields, whose values may be codes of the app: those are shown by their name.
     */
    private static function texts(array $rows, ?array $properties): array
    {
        $out = [];
        foreach ($rows as $label => $value) {
            $text = self::text($value, (string) $label, false, $properties);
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
    private static function text(mixed $value, string $field, bool $inside, ?array $properties): string|int|float|null
    {
        if (is_bool($value)) {
            $answer = __('rekhu-assistant::messages.'.($value ? 'yes' : 'no'));

            return $inside ? self::label($field).': '.$answer : $answer;
        }
        if (is_int($value) || is_float($value)) {
            return $value;
        }
        if (is_array($value)) {
            $parts = [];
            foreach (array_is_list($value) ? $value : self::withoutIds($value) as $key => $item) {
                $parts[] = is_string($key) ? self::text($item, $key, true, $properties) : self::text($item, $field, $inside, $properties);
            }
            $parts = array_filter($parts, fn ($v) => $v !== null);

            return $parts ? implode(', ', $parts) : null;
        }
        $text = is_scalar($value) ? trim((string) $value) : '';
        if ($text === '') {
            return null;
        }

        return $properties !== null ? self::named($field, $text, $properties) : $text;
    }

    /**
     * A field's value by the name the app gives it: its validation language line (validation.values.field.value),
     * else, for a field that takes one of a fixed list of codes, the code in words ("left_knee_front" reads "left
     * knee front"). Anything a person typed stays as it is.
     */
    private static function named(string $field, string $value, array $properties): string
    {
        $line = __('validation.values.'.$field.'.'.$value);
        if (is_string($line) && $line !== 'validation.values.'.$field.'.'.$value) {
            return $line;
        }
        $rule = (array) ($properties[$field] ?? []);
        $codes = (array) ($rule['enum'] ?? $rule['items']['enum'] ?? []);

        return in_array($value, $codes, true) && preg_match('/^[a-z][a-z0-9]*(_[a-z0-9]+)+$/', $value) ? str_replace('_', ' ', $value) : $value;
    }

    /**
     * The fields without the ones that hold a record's id (id, user_id, userId, customerID, uuid). A number a person
     * knows and types, such as a tax or passport number, is no record id and stays.
     */
    private static function withoutIds(array $fields): array
    {
        return array_filter($fields, fn ($key) => ! is_string($key)
            || preg_match('/^(national|tax|vat|passport|company|bank|student|employee)_?id$/i', $key)
            || ! preg_match('/^(id|ids|uuid)$|_(id|ids|uuid)$|[a-z](Id|Ids|ID|IDs|Uuid|UUID)$/', $key), ARRAY_FILTER_USE_KEY);
    }

    /** A field's name for the user: the app's own name for it when its validation language file has one. */
    private static function label(string $field): string
    {
        $line = __('validation.attributes.'.$field);

        return is_string($line) && $line !== 'validation.attributes.'.$field ? $line : (string) Str::of($field)->snake(' ')->replace('_', ' ');
    }
}
