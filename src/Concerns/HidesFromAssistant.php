<?php

namespace Rekhu\Assistant\Concerns;

use Rekhu\Assistant\RekhuAssistant;

/**
 * For an Eloquent model with columns the assistant never reads. They stay in the app's own pages and API; only while
 * an action runs for the assistant are they left out, as $hidden leaves them out everywhere. That holds for everything
 * the action itself writes out meanwhile (a search index, a cached copy, a job run at once): keep such work out of
 * the actions the assistant runs, or queue it. Never hide a record's id: the assistant needs it for the next action.
 *
 *     class Product extends Model
 *     {
 *         use HidesFromAssistant;
 *
 *         protected $hiddenFromAssistant = ['cost_price', 'internal_note'];
 *     }
 */
trait HidesFromAssistant
{
    /** The hidden attributes, with the ones kept from the assistant while one of its actions runs. */
    public function getHidden()
    {
        return RekhuAssistant::acting() ? array_values(array_unique([...parent::getHidden(), ...($this->hiddenFromAssistant ?? [])])) : parent::getHidden();
    }
}
