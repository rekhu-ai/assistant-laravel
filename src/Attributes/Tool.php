<?php

namespace Rekhu\Assistant\Attributes;

use Attribute;

/**
 * Marks a controller action the assistant may perform for the signed-in user. The route runs exactly as when the user
 * submits the form: its middleware, the form request's authorize() and rules, policies and events all apply.
 *
 *     #[Tool('Reorder a past order: the same products and quantities, delivered to the same address')]
 *     public function reorder(ReorderRequest $request, Order $order) { … }
 *
 * The input is read from the form request's rules; give "rules" when the action validates inline, as an array or as
 * the class of a form request (or any class with rules()) that several actions share. "inputs" says in a few words
 * what an input means (['status' => 'paid, pending or failed']). "fields" keeps only these fields of what the action
 * returns, for each record of a list (['id', 'name', 'address.city']), so a resource made for a page stays short.
 * The user clicks to confirm first on every route that changes something (any verb but GET); "confirm: false" lets
 * such an action run at once, "confirm: true" asks on a GET too. "guests" offers it in the public chat
 * too, to visitors who are not signed in; its route must then work without login. "label" is what the user reads while
 * it runs and on its cards, short and in their words, a text or one per language (['en' => 'Looking up your orders',
 * 'nl' => …]); the description is for the assistant and is never shown. The confirm card shows the input without
 * record ids; "summary" says it in the user's words instead: an invokable class (or 'Class@method') that gets
 * array $input and $user and returns the rows, ['Child' => 'Sara Ali', 'Day' => 'today'].
 */
#[Attribute(Attribute::TARGET_METHOD)]
class Tool
{
    /**
     * @param  array<string, mixed>|class-string  $rules
     * @param  array<string, string>  $inputs
     * @param  list<string>  $fields
     */
    public function __construct(
        public string $description,
        public ?string $name = null,
        public ?bool $confirm = null,
        public array|string $rules = [],
        public bool $guests = false,
        public string|array|null $label = null,
        public array $inputs = [],
        public array $fields = [],
        public ?string $summary = null,
    ) {}
}
