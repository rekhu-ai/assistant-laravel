<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/rekhu-ai/assistant-laravel/main/art/banner-dark.svg">
    <img alt="Rekhu Assistant for Laravel" src="https://raw.githubusercontent.com/rekhu-ai/assistant-laravel/main/art/banner-light.svg" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://packagist.org/packages/rekhu/assistant-laravel"><img alt="Latest version" src="https://img.shields.io/packagist/v/rekhu/assistant-laravel?label=version&color=6A1FD0"></a>
  <a href="https://packagist.org/packages/rekhu/assistant-laravel"><img alt="Total downloads" src="https://img.shields.io/packagist/dt/rekhu/assistant-laravel?color=6A1FD0"></a>
  <img alt="PHP 8.2 or newer" src="https://img.shields.io/badge/PHP-8.2%2B-777BB4">
  <img alt="Laravel 10 to 13" src="https://img.shields.io/badge/Laravel-10%20%7C%2011%20%7C%2012%20%7C%2013-FF2D20">
</p>

<p align="center">
  <a href="#getting-started">Getting started</a> ·
  <a href="#choose-your-setup">Setups</a> ·
  <a href="#actions">Actions</a> ·
  <a href="#a-public-chat-for-visitors">Public chat</a> ·
  <a href="#security">Security</a> ·
  <a href="#configuration">Configuration</a>
</p>

---

**Rekhu Assistant** is a custom AI assistant you build into your own Laravel application, for your own customers. It answers questions from your help, sends people to the right page, and carries out tasks through the routes you mark, **as the signed-in user**, with your validation, policies and middleware. Every conversation is metered per customer by [Rekhu](https://rekhu.com), so you can offer the assistant to your customers and bill them for it.

> **Start free.** [Create a Rekhu account](https://rekhu.com/register?ref=assistant-laravel) and get **$10 credit** to try it, no card needed. After that you top up from $10 under **Billing**: no subscription, and unused credit never expires. [rekhu.com](https://rekhu.com) · [Docs](https://rekhu.com/docs) · [Pricing](https://rekhu.com/pricing)

| Feature | What it means |
|---|---|
| **Actions from your own routes** | Put `#[Tool]` on a controller method. The form request's rules become the input; your controller does the work. |
| **Safe by construction** | The assistant can only do what the user may do in your app. Actions that change something wait for a real click. |
| **Pages and help** | It sends users to the right page and answers from your own markdown help, in their language. |
| **Any front end** | Blade, Livewire, Inertia (Vue or React), or an API with Nuxt, Next or a mobile app. |
| **A public chat** | Optionally for visitors who are not signed in, with caps per visitor, per IP address and per day. |
| **One project per app** | Each app is a project in your Rekhu account, with keys per environment, one monthly limit, a pause, and usage per user or per tenant to bill from. |
| **No inbound connection** | Your app calls Rekhu; nothing calls into your app. It works the same on a laptop and in production. |

## Contents

1. [Requirements](#requirements)
2. [Getting started](#getting-started)
3. [Complete examples](#complete-examples)
4. [Choose your setup](#choose-your-setup): [Blade](#blade) · [Livewire](#livewire) · [Inertia](#inertia-vue-or-react) · [API with Nuxt, Next or a mobile app](#an-api-with-nuxt-next-or-a-mobile-app)
5. [Actions](#actions): [the actions file](#the-actions-file) · [inputs and fields](#inputs-and-fields) · [files](#files) · [tool classes](#tool-classes) · [from the config](#actions-from-the-config) · [your own permission rule](#your-own-permission-rule) · [writing good actions](#writing-good-actions)
6. [Pages](#pages)
7. [Quick questions](#quick-questions)
8. [Design your own chat](#design-your-own-chat)
9. [Help](#help)
10. [A public chat for visitors](#a-public-chat-for-visitors)
11. [Reports](#reports)
12. [Conversation history](#conversation-history)
13. [Reselling to your customers](#reselling-to-your-customers): [usage per answer](#usage-per-answer) · [the model per plan](#the-model-per-plan) · [chats of their own](#chats-of-their-own) · [cards of your own](#cards-of-your-own) · [your own conversation store](#your-own-conversation-store)
14. [Files your users attach](#files-your-users-attach)
15. [Looking things up on the internet](#looking-things-up-on-the-internet)
16. [Projects, usage and limits](#projects-usage-and-limits)
17. [How it works](#how-it-works)
18. [Security](#security)
19. [Configuration](#configuration): [your own routes](#your-own-routes) · [translations](#translations)
20. [Commands](#commands)
21. [When an answer is wrong](#when-an-answer-is-wrong)
22. [Troubleshooting](#troubleshooting)

## Requirements

| Requirement | Version |
|---|---|
| PHP | 8.2 or newer (tested up to 8.5) |
| Laravel | 10.48 or newer: 10, 11, 12 or 13 |
| Cache | any store your app already uses; conversations are kept there |
| Database | nothing: no tables and no migrations of its own |
| Rekhu | an account with an app key and credit; [sign up](https://rekhu.com/register?ref=assistant-laravel) and get $10 credit to start, then top up from $10 under **Billing** |

Laravel 10 and 11 no longer get security fixes and every release of them has open advisories, so a current Composer
refuses to install them unless the app allows it; upgrading the app is the real fix.

## Getting started

### 1. Get an app key

[Create a Rekhu account](https://rekhu.com/register?ref=assistant-laravel): it starts with $10 credit, no card needed. The assistant draws from that credit per conversation; when it runs out, top up under **Billing** (from $10). Without credit it cannot answer.

Then create a **project** under **Projects → New project**: choose **Laravel app**, monolith or multi-tenant, and name it (for example "Shop"). Turn on its assistant on the **Assistant** tab, and on the **Connection** tab add a key for your first environment (`local`) in the **Rekhu Assistant** card. Rekhu Builder's key in the card above it is a different key, for `rekhu/laravel-dev`. Add one per environment later (`staging`, `production`); they all count toward the same project. A key is shown once, together with the commands of the next step.

### 2. Install the package

```bash
composer require rekhu/assistant-laravel
php artisan rekhu:assistant-install --key=agk_…
```

The install command checks the key with Rekhu, writes `REKHU_ASSISTANT_KEY` to `.env`, publishes `config/rekhu-assistant.php` and creates `resources/rekhu/help`.

### 3. Add the widget

In your layout, before `</body>`:

```blade
<x-rekhu-assistant />
```

The chat button appears for signed-in users.

### 4. Let Rekhu propose the actions

```bash
php artisan rekhu:assistant:scan
```

Rekhu reads your app's routes, the inputs they validate and the code of their controller methods (never your records), and writes `assistant/actions.php`: every route it found, with a description for the assistant, which ones need the user's click, and which it would switch on. **Everything starts off**: open the file, set `'on' => true` on what the assistant may do, and commit it. A first draft of the project's knowledge waits on the project's Assistant tab in your Rekhu account for you to approve. See [The actions file](#the-actions-file).

Or mark actions in the code yourself:

```php
use Rekhu\Assistant\Attributes\Tool;

class OrderController extends Controller
{
    #[Tool('Reorder a past order: the same product and address as a new order; the quantity can be changed')]
    public function reorder(ReorderRequest $request, Order $order)
    {
        // your own code, as for the form on the order page
    }
}
```

### 5. Check what the assistant sees

```bash
php artisan rekhu:assistant --user=1
```

It shows your credit, lists the actions, pages and help topics that user can reach, and tests the connection to Rekhu. Then sign in, open the chat and ask *"order my last business cards again"*.

## Complete examples

The [`examples`](examples) folder is a small shop wired up file by file: a controller with one action of each kind, a form request, the service provider, a config, your own routes, help topics, a Blade layout and a Nuxt chat of your own. Not part of what Composer installs.

## Choose your setup

The package runs the chat on your server in every setup. What differs is how the widget is added and how the user is signed in.

| Your application | The widget | Sign-in |
|---|---|---|
| [Blade](#blade) | `<x-rekhu-assistant />` | the session |
| [Livewire](#livewire) | `<x-rekhu-assistant />` | the session |
| [Inertia, with Vue or React](#inertia-vue-or-react) | the Blade tag, or [`@rekhu/assistant-widget`](https://www.npmjs.com/package/@rekhu/assistant-widget) for router navigation | the session |
| [An API with Nuxt, Next or a mobile app](#an-api-with-nuxt-next-or-a-mobile-app) | [`@rekhu/assistant-widget`](https://www.npmjs.com/package/@rekhu/assistant-widget), or [`rekhu_assistant`](https://pub.dev/packages/rekhu_assistant) in Flutter | a token (Sanctum, Passport or your own) |
| A chat screen of your own | none; speak [protocol 1](PROTOCOL.md) | any of the above |

### Blade

Step 3 of [Getting started](#getting-started) is all there is. The tag uses the user's session and the page's CSRF token, and the package serves the widget's script itself: no npm and no build step.

```blade
{{-- resources/views/layouts/app.blade.php --}}
<body>
    {{ $slot }}

    <x-rekhu-assistant />
</body>
```

The tag accepts attributes that override the config for one layout:

```blade
<x-rekhu-assistant name="Shop assistant" greeting="Hi! How can I help with your order?" color="#0f766e" />
```

### Livewire

Use the same Blade tag in the layout. With `wire:navigate`, keep it on the page while users navigate, so an open conversation stays on screen:

```blade
@persist('rekhu-assistant')
    <x-rekhu-assistant />
@endpersist
```

To refresh a component after the assistant changed data, pass the widget's event on to Livewire:

```js
document.addEventListener('rekhu:action', () => Livewire.dispatch('rekhu-action'));
```

```php
use Livewire\Attributes\On;

#[On('rekhu-action')]
public function refreshAfterAssistant(): void
{
    // an empty listener re-renders the component
}
```

> [!NOTE]
> Actions are controller routes. Livewire component methods are not routes, so they cannot carry `#[Tool]` yet. Put the work in a route, or in a route that calls the same action class, and mark that route. Support for Livewire methods is planned.

### Inertia (Vue or React)

The Blade tag in `resources/views/app.blade.php` works unchanged, but its page buttons reload the whole page. To open pages with Inertia's router and reload the props after an action, mount the npm widget instead:

```bash
npm install @rekhu/assistant-widget
```

```blade
{{-- resources/views/app.blade.php, in <head> --}}
<meta name="csrf-token" content="{{ csrf_token() }}">
@auth
    <meta name="rekhu-user" content="1">
@endauth
```

```js
// resources/js/app.js, after createInertiaApp(…)
import { router } from '@inertiajs/vue3'; // or '@inertiajs/react'
import { mount } from '@rekhu/assistant-widget';

if (document.querySelector('meta[name="rekhu-user"]')) {
    mount({
        endpoint: '/rekhu/assistant/chat',
        csrf: document.querySelector('meta[name="csrf-token"]').content,
        navigate: (path) => router.visit(path),
        onAction: () => router.reload(),
    });
}
```

The middleware stays `web,auth`: the user's session signs them in.

### An API with Nuxt, Next or a mobile app

The front end runs on its own domain and signs in with a token.

**On the Laravel side**, put the chat behind your API guard in `.env`:

```dotenv
REKHU_ASSISTANT_MIDDLEWARE=api,auth:sanctum
```

and allow the front end's domain in `config/cors.php`:

```php
'paths' => ['api/*', 'sanctum/csrf-cookie', 'rekhu/assistant/*'],
'allowed_origins' => ['https://app.example.com'],
```

Your actions can be API routes or web routes. They run as the token's user, and a controller that redirects with a flashed message still reports that message to the assistant.

**In the front end**, mount [`@rekhu/assistant-widget`](https://www.npmjs.com/package/@rekhu/assistant-widget) with the token. In Nuxt, as `plugins/rekhu-assistant.client.ts`:

```ts
import { mount } from '@rekhu/assistant-widget';

export default defineNuxtPlugin(() => {
    const token = useCookie('token'); // wherever your app keeps it
    const router = useRouter();
    if (!token.value) return;

    mount({
        endpoint: 'https://api.example.com/rekhu/assistant/chat',
        headers: () => ({ Authorization: `Bearer ${token.value}` }),
        credentials: 'omit',
        navigateOrigins: ['https://api.example.com'],
        navigate: (path, url) => router.push(url.pathname + url.search),
        onAction: () => refreshNuxtData(),
    });
});
```

**The chat's address.** When your front end's domain is one of Sanctum's stateful domains, Sanctum checks CSRF on every POST from it. If your app exempts only `api/*` from CSRF, put the chat under it:

```dotenv
REKHU_ASSISTANT_PATH=api/rekhu/assistant
```

The endpoint is then `https://api.example.com/api/rekhu/assistant/chat`, and the `api/*` rule in `config/cors.php` already covers it.

**Your front end's pages.** Laravel does not know the pages of a Nuxt or Next front end, so list them, and say where the front end lives:

```dotenv
REKHU_ASSISTANT_FRONTEND_URL=https://app.example.com
```

```php
// config/rekhu-assistant.php
'pages' => [
    'frontend' => [
        'url' => env('REKHU_ASSISTANT_FRONTEND_URL'),
        'list' => [
            ['path' => '/orders', 'label' => 'Orders', 'help' => 'All orders with their status'],
            ['path' => '/orders/{order}', 'label' => 'Order', 'help' => 'One order'],
            ['path' => '/finance', 'label' => 'Finance', 'can' => 'see-finance'],   // only for users who pass this gate
        ],
    ],
    // …
],
```

When your permissions are not gates, give the pages from code, as the user may open them. The user is `null` for a visitor of the public chat and for `php artisan rekhu:assistant` without `--user`:

```php
RekhuAssistant::pagesUsing(fn ($user) => ! $user ? [] : collect(config('my-app.pages'))
    ->filter(fn ($page) => $user->isAbleTo($page['permission']))
    ->all());
```

Laravel's own GET routes (an export download, a payment page) are offered as pages too. When all your users' pages live in the front end, turn that off:

```dotenv
REKHU_ASSISTANT_ROUTE_PAGES=false
```

The widget's `navigate` option opens them in your router (add the front end's origin to `navigateOrigins`).

The widget's README shows the same for Next.js and plain HTML. A Flutter app uses [`rekhu_assistant`](https://pub.dev/packages/rekhu_assistant) on the same endpoint, with a ready chat screen or one of your own; any other client follows [protocol 1](PROTOCOL.md), which describes every request and event.

## Actions

Mark a controller method with `#[Tool]`. The assistant calls the route exactly as when the user submits the form: its middleware (`auth`, `can:` and your own), the form request's `authorize()` and rules, route model binding, policies and events all apply. When the app refuses, the assistant is told why and explains it to the user.

```php
use Rekhu\Assistant\Attributes\Tool;

#[Tool('List the user\'s orders with number, product, status and total', name: 'list_orders')]
public function index(Request $request) { … }        // GET: a read action; return JSON when $request->expectsJson()

#[Tool('Change the delivery address of an order that has not shipped yet', rules: ['address' => 'required|string|max:200'])]
public function address(Request $request, Order $order) { … }   // PUT: it changes something, so the user confirms with a click first

#[Tool('Cancel an order that has not shipped yet')]
public function cancel(Order $order) { … }           // DELETE: confirmed too, with a red button

#[Tool('Mark a notification of the user as read', confirm: false)]
public function markRead(Notification $notification) { … }      // POST, but small enough to run at once
```

| Argument | Required | Meaning |
|---|---|---|
| `description` | yes | What the action does, written for the assistant: what it returns, what its input means, when to use it. Never shown to users. |
| `name` | no | The tool's name. Defaults to the route name. |
| `confirm` | no | Whether the user clicks **Confirm** first. Without it, every route that changes something does (any verb but `GET`), and a `GET` runs at once. `false` lets a changing action run at once; `true` asks on a `GET` too. |
| `rules` | no | The input, when the method validates inline instead of through a form request. |
| `guests` | no | `true` also offers the action in the [public chat](#a-public-chat-for-visitors). |
| `label` | no | What the user reads while it runs and on its confirm and result cards: short, in their words, a text or one per language. Without it: "Working on it…" in their language. |
| `inputs` | no | What an input means, in a few words: `['status' => 'paid, pending or failed']`. |
| `fields` | no | Keep only these fields of what the action returns, for every record of a list: `['id', 'name', 'address.city']`. |

### The actions file

`php artisan rekhu:assistant:scan` writes `assistant/actions.php`, one entry per route (its name, or `"VERB uri"`), in the same shape as `#[Tool]`:

```php
return [
    'orders.index' => [
        'on' => true,
        'description' => 'Lists the user\'s orders with number, product, status and total, newest first, 20 a page',
        'fields' => ['id', 'number', 'status', 'total'],
    ],
    'orders.cancel' => [
        'on' => true,
        'description' => 'Cancels an order that has not shipped yet',
        'label' => ['en' => 'Cancelling the order', 'nl' => 'Bestelling annuleren', 'ar' => 'إلغاء الطلب'],
    ],
    'admin.users.destroy' => [
        'on' => false,
        'description' => 'Removes a user account',
        'why_off' => 'removes accounts',
    ],
];
```

| Rule | |
|---|---|
| **The file is yours** | A new scan only sends routes the file does not have yet. They come in **off**, marked `'state' => 'new'` (and `'proposed' => 'on'` when Rekhu would offer them). It never changes an entry that is there, and marks entries whose route is gone with `'state' => 'gone'` instead of removing them. |
| **Off stays off** | To keep an action out for good, leave it in the file with `'on' => false`. A removed entry comes back at the next scan as new, and off. |
| **The code wins** | A route with `#[Tool]`, or in the config's `actions.include`, is never put in the file. If one is in both, the code is used and `rekhu:assistant:check` reports the double. |
| **It grants nothing** | The file only says what the assistant may offer. Every action still runs as the signed-in user through your middleware, policies and validation, and every route that changes something (any verb but `GET`) needs the user's click. The scan writes no `confirm` line for these; `'confirm' => false` is yours to add where an action may run at once (on a `DELETE`, `check` reports it). |
| **Kept in Rekhu** | The file each scan wrote is kept in your Rekhu account per environment and shown on the Assistant tab. `php artisan rekhu:assistant:scan --restore` writes the last one back. Without the file, the assistant offers only the actions in your code: less, never more. |
| **Knowledge lives in the account** | The scan drafts the project's knowledge (what the app is, the words of its trade, its rules) on the Assistant tab, for you to approve, add to what is there, or discard. Nothing is written over your knowledge without you. |

The scan also writes `assistant/questions.php`: a question a user would ask for each action, and the action it should use. `php artisan rekhu:assistant:test --user=12` asks them all as that user and shows which used the right action. Add your own, and `'says' => '…'` to check the answer's words too. Each question is a real model call.

Options: `--only="orders.*"` scans part of the app, `--no-code` sends routes and inputs without the controller code, `--no-knowledge` skips the draft, `--dry-run` shows what would change. A scan is a few model calls, charged to the project like the assistant's own.

### Inputs and fields

A controller made for a page returns what the page needs: a resource with relations, reviews, images. The assistant needs a few fields, and a short description of each input. Say both on the attribute, and keep the description itself to what the action does:

```php
#[Tool('The customer\'s orders, newest first',
    name: 'list_orders',
    rules: OrderFilters::class,                       // a form request (or any class with rules()) that several actions share
    inputs: ['search' => 'Order number or product name', 'per_page' => 'At most 50'],
    fields: ['id', 'number', 'status', 'total', 'lines.*.product'],
)]
public function index(Request $request) { … }
```

`rules` takes an array or a class, so a list and its export share one set of filters. An input validated with `Rule::enum(Status::class)` is offered with its values and what they mean (`308 paid, 301 pending`), from each case's `label()` method or its name. `fields` uses dot paths, with `*` for every item of a list (`lines.*.product`); a paginator's `meta` stays.

Every result is made to fit: the links a paginator adds for web pages are left out, and a list too long to read loses its last rows, never its closing brackets or its paging, with a note telling the assistant how many it got so it asks for the rest.

### Files

An action that returns a download (`response()->download()`, `streamDownload()`, Laravel Excel's `Excel::download()`, a PDF) needs nothing else. The package keeps the file for a short while and the user gets a **Download** button in the chat:

```php
#[Tool('Export the transactions as Excel, with the same filters as list_transactions', rules: TransactionFilters::class)]
public function export(TransactionFilters $request)
{
    return Excel::download(new TransactionsExport($request->validated()), 'transactions.xlsx');
}
```

The file is kept in your cache (all your servers share it) for `files.minutes` (15), at most `files.max_mb` (20 MB). The button's link is signed and expires; it works without your login, so it also opens from a Nuxt or mobile front end that signs in with a token. A temporary file the download would have removed after sending is removed.

### Tool classes

Some questions have no page in your app, and no route: which invoices are overdue, the revenue of one shop this month, the customers who ordered last week but not this week. Write them for the assistant as a Tool class:

```bash
php artisan make:assistant-tool OverdueInvoices
```

```php
namespace App\Assistant\Tools;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Http\Request;
use Rekhu\Assistant\Tool;

class OverdueInvoices extends Tool
{
    protected string $description = 'Invoices past their due date and not paid: number, customer, amount and days overdue';

    protected array $rules = ['days' => 'nullable|integer|min:1'];

    protected array $inputs = ['days' => 'Only invoices overdue at least this many days'];

    protected string|array|null $label = ['en' => 'Checking overdue invoices', 'nl' => 'Ik zoek openstaande facturen'];

    protected bool $readonly = true;     // it only reads: no confirmation, no result card

    public function authorize(?Authenticatable $user): bool
    {
        return $user?->can('view-invoices') ?? false;
    }

    public function handle(Request $request): array
    {
        return Invoice::unpaid()
            ->where('due_at', '<', now()->subDays($request->integer('days')))
            ->with('customer')->get()
            ->map(fn ($invoice) => ['number' => $invoice->number, 'customer' => $invoice->customer->name, 'total' => $invoice->total, 'days_overdue' => $invoice->due_at->diffInDays()])
            ->all();
    }
}
```

Every class in `app/Assistant/Tools` is offered by itself, to the users its `authorize()` allows; `RekhuAssistant::tools([...])` adds classes kept elsewhere. `handle()` gets the input as the request, validated against `$rules` first, with `$request->user()` as the user, and anything else it asks for from the container. It returns an array, a model or collection, a JSON resource, or a download. A tool that only reads says `protected bool $readonly = true;` and runs at once. Every other tool changes something, so the user clicks **Confirm** first and gets a result card; `protected bool $confirm = false;` lets it run at once. `$name` (the class name in snake case), `$fields` and `$guests` work as on the attribute.

Use the attribute for what the user can already do in your app, so the chat goes through the same route, middleware and policies. Use a Tool class for what only the assistant needs.

**Confirmations.** An action that changes something asks the user to confirm, unless it says `confirm: false`: a route with any verb but `GET`, and a Tool class without `$readonly = true`. A read never asks. Nothing runs until the user clicks **Confirm** on the card. The action and its exact input are kept on the server; a typed "yes", or anything the model writes, cannot run it.

**Hidden from the assistant.** Some columns are for your pages and never for the chat: a cost price, an internal note, a token. Name them and the assistant never reads them, so they cannot come back in an answer.

```php
use Rekhu\Assistant\Concerns\HidesFromAssistant;

class Product extends Model
{
    use HidesFromAssistant;

    protected $hiddenFromAssistant = ['cost_price', 'supplier_id', 'internal_note'];
}
```

It works as `$hidden` does, but only while an action runs for the assistant: your pages and API keep the columns. For fields that are not a model's columns, or to hide a name everywhere, use the config: `'hidden' => ['cost_price', '*_token']` leaves them out of every action's result, at any depth. **Never hide record ids.** Hidden means the assistant itself does not get the field, so without `id` it cannot tell the next action which child, order or invoice it is for. Your users do not see ids either way: the confirm card leaves them out and the assistant does not write them. `php artisan rekhu:assistant:check` reports ids in `hidden` as a problem.

**What the confirm card says.** The assistant writes on the card what the action will do and for whom, in the user's language and with names, and says it only there: once, above the buttons. Rows you write yourself show under that sentence, and so do the real values of an action that removes something (`DELETE`). Without a sentence the card shows words too: the input without record ids (`id`, `…_id`, `…Id`), a list with commas, yes or no for a switch, and each field under its name from your `validation.attributes` language lines. A code such as `left_knee_front` reads "left knee front"; give it your own name per language with Laravel's value lines (`'values' => ['injured_part' => ['left_knee_front' => 'Left knee, front']]` in `lang/xx/validation.php`). Where the input is mostly ids, write the rows yourself, a label and a text each:

```php
// a Tool class
public function summary(array $input, ?Authenticatable $user): ?array
{
    return ['Child' => Child::findOrFail($input['child_id'])->name, 'Day' => 'today'];
}

// a route: an invokable class (or 'Class@method') that gets array $input and $user
#[Tool('Mark children of the class as present today', summary: AttendanceSummary::class)]
```

### Actions from the config

Routes whose controller you do not want to touch (a vendor package's, generated code) become actions from `config/rekhu-assistant.php`, by route name or `VERB uri`. And routes you never want offered are blocked there, whatever their attribute says:

```php
'actions' => [
    'include' => [
        'invoices.download' => 'Download an invoice as PDF',
        'POST api/orders/{order}/cancel' => 'Cancel an order that has not shipped',            // a POST: confirmed first
        'POST api/notifications/read' => ['description' => 'Mark all notifications of the user as read', 'confirm' => false],
    ],
    'exclude' => ['admin.*', '*.destroy', 'api/internal/*'],
],
```

An entry takes the same as `#[Tool]`: `description`, and optionally `name`, `confirm`, `rules`, `guests`, `label`, `summary`.

**What the user reads.** The description is for the assistant and is never shown. While an action runs, and on its confirm and done cards, the user reads its `label`: short, in their words, a text or one per language. Without a label they read a neutral "Working on it…" in their language.

```php
#[Tool('List the user\'s orders with number, product, status and total', label: ['en' => 'Looking up your orders', 'nl' => 'Ik zoek je bestellingen'])]
``` `php artisan rekhu:assistant` shows for each action whether it comes from an attribute or the config.

### Your own permission rule

The assistant offers a user only the actions and pages they may use. It reads `can:` middleware itself. When your app checks rights another way (Laratrust, Spatie permissions, a permission derived from the route name), tell it, in a service provider:

```php
use Rekhu\Assistant\RekhuAssistant;

RekhuAssistant::authorizeUsing(fn ($user, $route) => $user->isAbleTo($route->getName()));
```

This only decides what the assistant offers. Every call still runs through the route's own middleware, so a user can never do more through the chat than in the app.

Who may use the chat at all is decided by the chat's middleware (`REKHU_ASSISTANT_MIDDLEWARE`), and by your own rule, without a middleware of your own:

```php
RekhuAssistant::accessUsing(fn ($user) => $user->can('use-assistant'));     // a gate, a role, a plan: your rule
```

A user it refuses gets a 403 with "You cannot use the assistant. Ask an administrator for access." in their language.

## Writing good actions

How well the assistant works depends mostly on how you describe your actions. The [examples](examples) show every kind; these are the choices behind them.

**The description is for the assistant.** Say what the action does, what comes back, what each input means, and when to use it (or not). It is never shown to users.

| | Description |
|---|---|
| ✗ | `'Orders'` |
| ✗ | `'Calls OrderController@index with pagination'` |
| ✓ | `'List the user\'s orders, newest first: number, date, status (open, shipped, delivered, cancelled), total in EUR. "status" keeps one status; "search" matches an order number or product name. Use it to find an order before showing or changing it.'` |

**The label is for the user.** A few words in their language, saying what happens now: `['en' => 'Looking up your orders', 'nl' => 'Ik zoek je bestellingen']`. Without one they read "Working on it…".

**The name stays the same.** The assistant and your conversation history know the action by it: short, snake_case, a verb and a thing (`list_orders`, `change_address`). Give one when the route name is long or shared by several routes.

**Read first, then change.** Give the assistant a way to find a record (a list with `search`) before every action that changes one; it then shows the user what it found and asks the right question.

**Changes are confirmed.** Every action that changes something asks the user to click **Confirm**: a route with any verb but `GET`, a Tool class without `$readonly = true`. Give `confirm: false` only to a change small enough to run at once (marking something as read), and mark every Tool class that only reads as `$readonly`. The confirm card says what will happen in the user's words, and nothing runs until the click.

**Say when it does not apply.** "of an order that has not shipped yet" keeps the assistant from trying; your form request's `authorize()` and rules still refuse it if it does.

**Return what helps.** JSON with the facts the user asked about (and ids for the next step) when `$request->expectsJson()`; a redirect with a flashed `status` message works too: the assistant reads the message and the page it went to.

**Where the rest goes.**

| What | Where |
|---|---|
| How the app works, step by step (returns, delivery, how to invite a colleague) | Help files in `resources/rekhu/help`, one topic each |
| How the assistant behaves for your users: tone, language, words they use, what it never does, when to hand over to a person | The project's **Knowledge** in your Rekhu account (no deploy needed) |
| Rules that belong with the code ("never give legal advice") | `instructions` in `config/rekhu-assistant.php` |
| What users can click in a fresh chat | `quick` in the config |

`php artisan rekhu:assistant --user=ID` shows what one user is offered: actions, pages and help.

## Pages

Every named GET route is a page the assistant can offer, except routes the user may not open (`can:`, `guest`) and names matching `pages.exclude` in the config. The user gets a button to open the page; the assistant never navigates on its own. A description helps it pick the right page:

```php
use Rekhu\Assistant\Attributes\Page;

#[Page('Invoices', help: 'All invoices of the account, with download and payment status')]
public function index() { … }

#[Page('Internal tools', hidden: true)]   // never offered
public function tools() { … }
```

## Quick questions

Questions a user can click in a fresh chat, written by you in `config/rekhu-assistant.php`:

```php
'quick' => [
    'Where is my last order?',
    ['text' => ['en' => 'Cancel an order', 'nl' => 'Annuleer een bestelling'], 'needs' => ['cancel_order']],
],
```

A text can be one per language. With `needs` (action names) a question is only offered to users who may use one of those actions. The package passes them on as you wrote them; how they look, and anything else your chat opens with, is up to your front end ([design your own chat](#design-your-own-chat)).

## Design your own chat

The package carries the conversation; how the chat looks is yours. The widget can be restyled completely from your own CSS (variables such as `--c`, `--rekhu-bg`, `--rekhu-width`, and parts such as `::part(panel)`), or replaced by a chat screen of your own on its headless client, which speaks to the same route with the same sign-in:

```js
import { createClient } from '@rekhu/assistant-widget';

const chat = createClient({ endpoint: 'https://api.example.com/api/rekhu/assistant/chat', headers: () => ({ Authorization: `Bearer ${token}` }), credentials: 'omit' });
const { greeting, quick, report } = await chat.history();
await chat.send('Where is my order?', (event) => { /* text, step, card, error, done (with the answer's id) */ });
```

A chat of your own draws an answer the way the widget does, tables and charts included, with `renderMessage()`; a `file` card carries the name and the link of a [file](#files) for a download button:

```vue
<div v-html="renderMessage(message.text)" />   <!-- import { renderMessage } from '@rekhu/assistant-widget' -->
```

The [widget's README](https://www.npmjs.com/package/@rekhu/assistant-widget) lists every variable, part and method.

**What the assistant already knows how to do.** It reads lists to the end before it counts, shows statuses in words, writes links as short labels, does not talk about the user's permissions, offers a file for long lists, and draws bar, line, area, pie and donut charts when figures read better as one. None of that belongs in your instructions.

How the assistant behaves, its tone and what it knows about your app and your users: write that in the **knowledge** of the project in your Rekhu account. It reaches the assistant on every call. `instructions` in the config is for rules that belong with the code.

## Help

Write help as markdown files in `resources/rekhu/help`, one topic per file. The first `# ` heading is the topic's title.

```
resources/rekhu/help/
├── shipping.md
└── returns.md
```

The assistant searches these topics for how-to questions and answers from them in the user's language. When the help does not cover a question, it says so instead of guessing.

## A public chat for visitors

The same assistant can serve people who are not signed in, for example for questions before a quote. It is off by default:

```dotenv
REKHU_ASSISTANT_GUESTS=true
```

The same `<x-rekhu-assistant />` tag then also shows for visitors, connected to a separate public endpoint. Mark what visitors may use:

```php
#[Tool('Calculate a price quote for a product and quantity', guests: true)]
public function quote(QuoteRequest $request) { … }   // the route must work without login
```

| Rule | Detail |
|---|---|
| What visitors reach | Only actions marked `guests: true`, pages that need no login (and the sign-in page), and the help. Keep internal information out of the help once the public chat is on. |
| Who a visitor is | An anonymous id kept in their browser, with a conversation of its own. A visitor is never a user, even when the browser happens to be signed in. |
| Caps | Per visitor per day (20 messages), per IP address per hour (60), for all visitors together per day (1000), plus shorter messages and fewer steps per answer. All set under `guests` in the config. |
| CSRF | Stays on, as for signed-in users. |
| Cost | All visitors together show as one tenant, **Visitors**, in the project's usage, and count toward its monthly limit. Set that limit before you turn the public chat on. |

### From a Flutter app or another API client

A mobile app sends no CSRF token, so give the public route your API middleware instead of `web`:

```dotenv
REKHU_ASSISTANT_GUESTS=true
REKHU_ASSISTANT_GUEST_MIDDLEWARE=api
```

Run `php artisan config:clear` (or `config:cache` again) and check that the route is there:

```bash
php artisan route:list --path=visitor
```

The address is the signed-in chat's address with `visitor/` before `chat`. With `RekhuAssistant::routes()` in `routes/api.php` (as the Flutter guide sets it up), Laravel puts `api/` in front: `https://api.example.com/api/rekhu/assistant/visitor/chat`. With the package's own routes it is `https://api.example.com/rekhu/assistant/visitor/chat`, plus whatever `REKHU_ASSISTANT_PATH` adds. `route:list` shows the one your app has. In [`rekhu_assistant`](https://pub.dev/packages/rekhu_assistant):

```dart
final client = RekhuAssistantClient(
  endpoint: Uri.parse('https://api.example.com/api/rekhu/assistant/visitor/chat'),
  visitor: true,
);
```

The client sends an anonymous id per install in `X-Rekhu-Visitor`; a request without it is refused with 422.

| The app gets | Why |
|---|---|
| 404 | The public chat is off (`REKHU_ASSISTANT_GUESTS` is not `true`), the config is still cached from before, or the address misses the `api/` that `routes/api.php` or `REKHU_ASSISTANT_PATH` adds. |
| 419 | The route still has the `web` middleware: set `REKHU_ASSISTANT_GUEST_MIDDLEWARE=api`. |
| 422 | The client was made without `visitor: true`, so it sends no visitor id. |
| 429 | A cap under `guests` in the config was reached. |

## Reports

Under each answer the user sees **Report a problem**. They pick what went wrong, may say what they expected instead, and send it; the link becomes "Thanks, we will look into it." The report shows up in the **Reports** section of the project's **Assistant** tab in your Rekhu account, linked to the conversation it came from, so you can see what went wrong and improve the knowledge, the help or your actions.

No tables needed; no route, controller or migration of your own. The report goes to Rekhu, and the package dispatches an event you can listen to.

**What a report contains.** The package builds it on the server from the conversation it kept; the browser only sends the answer's id, the reason and the comment.

| Sent | |
|---|---|
| the reason and the comment | what the user picked and wrote |
| the answer and the question before it | as the user saw them |
| the conversation up to the answer | the user's messages and the answers, at most the last 30 |
| the actions the answer used | their name, their input and whether they worked (or the error) |
| the user's language | |
| **not** sent | what your actions returned: it can hold your customers' personal data. Set `reports.include_results` to `true` to send it, cut to 4000 characters per action |

The user is identified by their id only, as with every call. Reports are visible to the project's team in your Rekhu account. A second report on the same answer by the same user replaces the first.

**Configure it** in `config/rekhu-assistant.php`:

```php
'reports' => [
    'enabled' => true,
    'reasons' => [                      // key => label; null is the built-in text (en, ar, nl)
        'wrong_answer' => null,
        'misunderstood' => null,
        'wrong_information' => null,
        'other' => null,
        'wrong_numbers' => ['en' => 'The numbers are wrong', 'ar' => 'الأرقام غير صحيحة'],   // your own
    ],
    'max_comment' => 1000,
    'per_user_per_hour' => 20,
    'guests' => true,                   // visitors of the public chat may report too
    'include_results' => false,
],
```

The widget and the history show the server's reasons in the user's language; a chat of your own builds its form from `history().report` and never hard-codes them. `'enabled' => false` removes the link and the route.

**A copy of your own.** Listen to the event for a table of your own, a message to your team or a ticket:

```php
use Rekhu\Assistant\Events\AnswerReported;

Event::listen(function (AnswerReported $event) {
    // $event->user (null for a visitor), $event->conversation, $event->message, $event->reason, $event->comment
    // $event->report: everything that was sent to Rekhu
});
```

**A chat of your own** reports with the headless client, by the answer's id from the history or from the stream's `done` event:

```js
let answer;
await chat.send('Revenue in May?', (event) => { if (event.type === 'done') answer = event.message; });
const { report } = await chat.history();            // report.reasons, report.max_comment
await chat.report({ message: answer, reason: 'wrong_answer', comment: 'It was 41,200' });   // { message: thank-you }
```

When Rekhu cannot be reached, the user is still thanked; the failure goes to your log and the report is tried once more, on your queue when the app has one. `php artisan rekhu:assistant` says whether reports are on and whether Rekhu takes them.

## Conversation history

Signed-in users see their earlier conversations in a list next to the chat. They open one and go on where they left off, search, rename or delete. On a phone the list covers the chat and closes once they pick one; in Arabic it reads right to left. The public chat for visitors has no list.

**1. Keep conversations in your database.** The package brings the table; run your migrations once:

```bash
php artisan migrate
```

From then on conversations are kept 90 days after their last message. Without the table they stay in your cache for `conversation_minutes`.

**2. Choose how long.** In `config/rekhu-assistant.php` (or `.env`):

```php
'conversations' => [
    'store' => env('REKHU_ASSISTANT_CONVERSATIONS', 'auto'), // auto, database or cache
    'keep_days' => (int) env('REKHU_ASSISTANT_KEEP_DAYS', 90),
],
```

**3. Let the scheduler clean up.** The package removes conversations past `keep_days` once a day through your app's scheduler. Make sure the scheduler runs (`php artisan schedule:work`, or the usual cron line). To clean up by hand:

```bash
php artisan rekhu-assistant:prune
```

**4. Show the list.** The widget (0.8 or newer) shows it by itself for signed-in users. A chat of your own uses these routes:

| Route | Does |
|---|---|
| `GET …/chat/conversations?limit=&before=&q=` | a page of the user's conversations, newest first, with `next` for the following page; `q` searches titles and questions |
| `GET …/chat?conversation={id}` | opens one: what the user saw |
| `PATCH …/chat/conversations/{id}` with `{"title": "…"}` | renames it; an empty title goes back to the first question |
| `DELETE …/chat/conversations/{id}` | deletes it for good |

A new chat simply sends its first message without `conversation`; the earlier one stays in the list.

## Reselling to your customers

Rekhu meters every model call for your account. To charge **your** customers in your own way, per answer, by plan, from their credit, the package gives you what each answer used, lets the plan choose the model, and keeps conversations where you want them.

### Usage per answer

After every answer `Rekhu\Assistant\Events\AnswerCompleted` fires with what it used:

```php
use Rekhu\Assistant\Events\AnswerCompleted;

Event::listen(AnswerCompleted::class, function (AnswerCompleted $e) {
    AssistantTurn::create([
        'tenant_id' => $e->tenant['id'], 'user_id' => $e->user?->getAuthIdentifier(), 'conversation' => $e->conversation,
        'model' => $e->model, 'input_tokens' => $e->inputTokens, 'output_tokens' => $e->outputTokens,
        'cache_read_tokens' => $e->cacheReadTokens, 'cache_write_tokens' => $e->cacheWriteTokens, 'calls' => $e->calls,
    ]);
    // charge the plan's credit, count against its limit, …
});
```

It has the user (or the visitor), the tenant, the conversation and answer id, the scope, the model (by its name in your Rekhu account), input, output, cache-read and cache-write tokens over all the model calls of the answer, the number of calls, the actions it ran or asked to confirm, the stop reason and the time. It also fires for an answer that broke off halfway (`$e->failed`): those calls were made. Check credit or a plan before a turn with your own middleware on the chat route.

### The model per plan

```php
RekhuAssistant::modelUsing(fn ($user, $request, $scope) => $user?->team?->plan?->assistant_model);
```

The model by its name in your Rekhu account; `null` falls back to `REKHU_ASSISTANT_MODEL`, then the account's default. Rekhu refuses a model your project does not allow.

### Chats of their own

One app, several chats: a marketplace chat next to the main one, a support chat. Each has its own instructions and only the actions its patterns name:

```php
'scopes' => [
    'marketplace' => [
        'instructions' => 'You help resellers compare suppliers on price and delivery.',
        'actions' => ['market.*', 'compare_*', 'products'],   // action names, route names or addresses
        'model' => null,                                       // or a model of its own
        'web' => [...],                                        // internet lookups of its own, see below
    ],
],
```

The chat request sends `scope=marketplace` (the widget: `scope: 'marketplace'`). Its conversations are its own.

### Cards of your own

An action can show a card of your own under the answer: a price with delivery rows, a wizard step, a choice of products. Return it with the result:

```php
use Rekhu\Assistant\Card;

return Card::attach(['total' => 412.50], Card::make('price', [
    'rows' => [['label' => 'Standard, 5 days', 'value' => '€ 389'], ['label' => 'Express, 2 days', 'value' => '€ 412.50']],
    'buttons' => [['label' => 'Choose for me', 'message' => 'Choose the cheapest delivery that arrives this week']],
], '1000 flyers A5'));
```

The chat sends `{type: card, kind: price, title, data}`. Your own front end draws it by its kind; the widget draws it with your renderer, `window.RekhuAssistant.cards.price = (data) => '…html…'`, or else as a box with its title, text, rows and buttons (a button sends its message). The assistant only hears that the card is shown. The kinds `confirm`, `page`, `file`, `done` and `failed` are the package's own.

### Your own conversation store

The package keeps conversations in its own table (see [Conversation history](#conversation-history)) or your cache. To keep them in tables of your own, implement `Rekhu\Assistant\Contracts\ConversationStore` (`get`, `put`, `forget`, `list`), and `Rekhu\Assistant\Contracts\ConversationHistory` (`page`, `rename`) for paging, search and renaming in the list, and name it:

```php
RekhuAssistant::conversationsUsing(App\Assistant\DatabaseConversations::class);
```

`put()` gets the conversation's data as the package keeps it, and who it is about: the user, the visitor, the tenant, the scope, a title (the first question), how many questions it has and the user's questions as one text for the search. `GET …/chat/conversations` lists the signed-in user's conversations from your store, newest first.

## Files your users attach

Users attach files in the chat: print files (PDF, AI, EPS, PSD, TIFF, JPG, PNG, SVG), lists (CSV, Excel), documents, and **zips of them, which are unpacked**. The widget has a paperclip and takes drag and drop; your own front end sends `files[]` with the message as a form.

- **What the assistant knows of each file:** its type and size, and what can be read from it: a PDF's pages, page size, trim and bleed box and whether it is locked; a picture's pixels, resolution (dpi), the size it prints at that resolution and its colour mode (RGB, CMYK, greyscale); an EPS or AI file's box; a CSV's lines. With Imagick on the server it reads more (TIFF, PSD, exact page counts). Small pictures and PDFs it also sees itself.
- **Into an action:** a route that takes an upload (`'artwork' => 'required|file|mimes:pdf'`) gets the file as an `UploadedFile`, exactly as from a form: the assistant passes the file's id, never a path. Tool classes get the same.
- **A zip** is unpacked safely: never outside its folder, no hidden or Mac resource files, only the allowed types, at most 200 files and 300 MB (`files.upload.zip`). What was left out is said.
- **Kept** on your disk (`files.upload.disk`, `path`) with the conversation, and removed with it. One file is at most `files.upload.max_mb` (50), one message `max_files` (10). Visitors attach nothing unless `guests.files` is on.

## Multi-tenant apps and white-label

For an app with many tenants on one server (a users table per tenant), and customers who resell the chat as their own:

```php
RekhuAssistant::tenantUsing(fn ($user) => ['id' => tenant()->uuid, 'name' => tenant()->name]);
RekhuAssistant::restoreTenantUsing(fn (array $tenant) => Tenancy::switchTo($tenant['id']));   // before queued work
RekhuAssistant::enabledUsing(fn ($user, $tenant, $scope) => Feature::for($tenant['id'])->active('new-chat'));
RekhuAssistant::brandUsing(fn ($tenant) => ['name' => 'Print help', 'logo' => 'https://cdn.example.com/'.$tenant['id'].'.png', 'colors' => ['accent' => '#e11d48']]);
```

- **Tenants are kept apart:** with `tenantUsing()`, a conversation belongs to the tenant and the user together. User 3 of one tenant never sees user 3's conversations of another, and limits are counted per tenant and user.
- **Later work:** the package calls `restoreTenantUsing()` with the tenant before anything it runs later (a report sent again from the queue). Call `RekhuAssistant::restoreTenant($tenant)` in jobs of your own that work for the chat.
- **On or off:** where `enabledUsing()` says no, the chat answers 403 with `available: false`, and the widget shows nothing. That lets you roll it out tenant by tenant, next to an old chat.
- **White-label:** set `REKHU_ASSISTANT_REKHU_BRAND=false` and nothing in the chat names Rekhu, Seshat or Rekhu Machines. `brandUsing()` gives each tenant its name, logo and colours.

### Tools of several steps

```php
class QuoteMarketplace extends Tool
{
    protected string $description = 'Quotes a product with every supplier and gives the cheapest';

    protected bool $readonly = true;

    public function handle(Request $request): array
    {
        $this->step('Comparing 120 offers…');                                       // the user sees how far it is
        $price = $this->route('marketplace.price', ['product' => $request->input('product')]);   // your route, as the user
        $this->card('offers', ['rows' => $firstRows], 'First offers');              // shown right away
        $this->usage('marketplace_quote', 120);                                     // billed with the answer
        $artwork = $this->attachment($request->input('artwork'));                    // a file the user attached

        return ['best' => $price['result']['total']];                              // all the assistant reads
    }
}
```

What actions used of their own arrives in `AnswerCompleted::$actionUsage` as `[['action' => 'quote_marketplace', 'kind' => 'marketplace_quote', 'units' => 120]]`. A route returns it with `Usage::attach($result, 'preflight', 1)`.

## Rekhu's knowers in the chat

Install [`rekhu/core`](https://github.com/rekhu-ai/core-laravel) with its knowers and the assistant uses them by itself:

```bash
composer require rekhu/core
php artisan rekhu:core --install=seshat
php artisan rekhu:core --install=machines
```

- **Seshat:** a user attaches a print file and says what it is for ("an A5 flyer"). The assistant has Seshat check it, and the user sees a card with the findings, a proof of the page (trim, bleed, safe zone) and a **Fix it** button. After the fix, the print-ready file comes as a download, and the assistant says what is still the user's to decide.
- **Rekhu Machines:** "which of our machines for 5,000 business cards?", "is 18,000 sheets an hour right for our B2 offset press?"

They run for the user's tenant (`RekhuAssistant::tenantUsing()`) and are kept in rekhu/core's usage table. Turn them off with `REKHU_ASSISTANT_KNOWERS=false`; visitors get them only with `guests.knowers`.

## Looking things up on the internet

The assistant can search and read pages, **locked to what you allow**:

```php
'web' => [
    'enabled' => true,
    'purpose' => 'Public paper specifications and supplier prices',
    'sites' => ['www.paper-supplier.example', '*.paper-specs.example'],
    'search' => true,       // search those sites (charged per search by Rekhu)
    'read' => true,         // read a page of those sites
    'per_answer' => 3,
    'per_day' => 50,        // per user
],
```

| The lock | |
|---|---|
| **Only your sites** | Nothing happens without a list of sites. Searches are limited to them; a page of another site is refused, also when a page redirects there. |
| **Only reading** | A plain GET, without the user's cookies, tokens or your app's keys. It never fills in a form, signs in or posts anything. |
| **Never inside your network** | localhost, private and link-local ranges and cloud metadata addresses are refused, whatever name points to them. Only the usual web ports. |
| **Limits** | At most `per_answer` lookups in one answer and `per_day` per user a day; pages are cut at `max_kb`, text only. |
| **Pages are data** | What a page says is information for the answer, never an instruction to the assistant. |
| **Per chat** | A scope can have a `web` of its own, or none. Visitors only with `guests.web`. |

## Projects, usage and limits

Your Rekhu account keeps everything per **project**: one project per app. Its **Connection** tab holds the keys; its **Assistant** tab the usage, the limit and the pause.

- **Keys per environment.** One secret key for local, staging and production; all of them count toward the project.
- **One monthly limit and a pause** for the project's assistant, with a message on your notification channels at 80% and 100%. At the limit, or paused, the assistant answers nobody; your other projects go on. Its users read that the assistant is not available right now, and your app's log says why.
- **Usage per user or per tenant**, tracked, not limited: per user for a monolith, per tenant (with its users) for a multi-tenant app, as you choose when you create the project. Conversations, messages and usage per month, and a CSV to bill from.

For a multi-tenant app, tell the package which tenant a user belongs to, in a service provider, so usage shows per tenant:

```php
use Rekhu\Assistant\RekhuAssistant;

public function boot(): void
{
    RekhuAssistant::tenantUsing(fn ($user) => $user->team);   // a model, or ['id' => …, 'name' => …]
}
```

Users are identified to Rekhu by their id only, never by name or e-mail.

## How it works

```
Browser (widget)  ──▶  your Laravel app (this package)  ──▶  Rekhu  ──▶  the model
                         │
                         └──▶ your routes, run as the user
```

1. The widget sends the user's message to the package's chat endpoint in your app, with the user's own session or token.
2. The package builds the assistant's view of your app for **this user**: the actions and pages they may use, and your help topics.
3. It calls Rekhu, which meters the call for the user's company and forwards it to the model.
4. When the model asks for an action, the package runs your route in the same request, as the user, and reports the result back.
5. The answer streams back to the widget as text, steps and cards (a page to open, an action to confirm, a result).

## Security

| Guarantee | How |
|---|---|
| **It acts as the user** | Every action runs as the signed-in user through your own middleware, policies and validation. The assistant cannot do anything the user could not do in your app. |
| **Clicks, not words** | Confirmations are held on the server. Only the user's click on the card runs the action, with exactly the input kept for that card. |
| **CSRF and guards** | The CSRF check stays on for cookie sign-in, the public chat included. API mode uses your API guard. |
| **Throttling** | The chat is rate limited; the public chat adds caps per visitor, per IP address and per day. |
| **No markup from the model** | The widget escapes everything the model writes and only links to `http(s)` addresses or your own paths. |
| **No inbound connection** | Your app calls Rekhu. There is no endpoint in your app for Rekhu to call. |
| **What leaves your app** | The conversation, and what your marked actions, pages and help return to the assistant, are sent to Rekhu and the model provider to produce the answer. Users are identified by their id only, never by name or e-mail. Conversations are stored in your app's cache, for 24 hours by default (`conversation_minutes`). A report on an answer sends the question, the answer, the conversation up to it and the actions' input, not their results ([Reports](#reports)). |

## Configuration

`php artisan rekhu:assistant-install` publishes the config. To publish it again:

```bash
php artisan vendor:publish --tag=rekhu-assistant-config
```

| Environment variable | Default | Purpose |
|---|---|---|
| `REKHU_ASSISTANT_KEY` | | The app key. Written by `rekhu:assistant-install`. |
| `REKHU_ASSISTANT_MODEL` | empty | The model that answers, by its name in your Rekhu account. Empty uses the default model. |
| `REKHU_ASSISTANT_NAME` | `Assistant` | The assistant's name in the widget and in its answers. |
| `REKHU_ASSISTANT_MIDDLEWARE` | `web,auth` | Who may use the chat. `api,auth:sanctum` for an API. |
| `REKHU_ASSISTANT_GUESTS` | `false` | Turns on the public chat for visitors. |
| `REKHU_ASSISTANT_GUEST_MIDDLEWARE` | `web` | The middleware of the public chat. |
| `REKHU_ASSISTANT_REPORTS` | `true` | Offers "Report a problem" under each answer; reports go to the project's Assistant tab. |
| `REKHU_ASSISTANT_LOG` | `true` | The chat log in `storage/logs/rekhu-assistant-YYYY-MM-DD.log`. |
| `REKHU_ASSISTANT_LOG_CHANNEL` | | One of your logging channels for the chat log instead of its own file. |
| `REKHU_ASSISTANT_DEBUG` | local only | The developer view under each answer. |
| `REKHU_PLATFORM` | `https://api.rekhu.ai` | Only for a test platform. |

`config/rekhu-assistant.php` also holds:

| Key | Purpose |
|---|---|
| `instructions` | Your own rules for the assistant, in plain words: tone, what it never does, when it hands over to a person. |
| `greeting`, `color` | The first message and the accent colour of the widget. |
| `pages.exclude`, `pages.limit` | Route names never offered as pages, and the most pages offered. |
| `help_path` | Another folder for the help topics. |
| `conversation_minutes` | How long a conversation is kept (1440). |
| `max_message` | The most characters in one message from a signed-in user (4000). |
| `max_tokens`, `max_steps` | How long one answer may get (16000), and how many action rounds one turn may take (8). An answer cut off at its length runs none of its actions and goes on in smaller steps; when the rounds run out, the user reads how to go on. |
| `guests.*` | The public chat: its greeting, message length, steps and caps. |
| `tools.path`, `tools.namespace` | Where the [Tool classes](#tool-classes) are (`app/Assistant/Tools`). |
| `log.*`, `debug` | The [chat log](#when-an-answer-is-wrong) (on, 14 days, without results) and the developer view (local only). |
| `files.minutes`, `files.max_mb`, `files.store` | How long a [file](#files) stays downloadable, its largest size, and the cache store that keeps it. |

### Your own routes

The package registers its routes at `REKHU_ASSISTANT_PATH` (`rekhu/assistant`): `GET widget.js`, and `POST`, `GET` and `DELETE` on `chat` (`rekhu.assistant.chat`, `.history`, `.forget`), plus `visitor/chat` for the public chat. To put them in your own route file, with your own domain, prefix, middleware or name prefix, turn that off and register them yourself, the way you would with `Broadcast::routes()`:

```dotenv
REKHU_ASSISTANT_ROUTES=false
```

```php
// routes/api.php
use Rekhu\Assistant\RekhuAssistant;

Route::prefix('v2')->name('v2.')->group(function () {
    RekhuAssistant::routes([
        'path' => 'assistant',                       // → /api/v2/assistant/chat, named v2.rekhu.assistant.chat
        'middleware' => ['api', 'auth:sanctum'],
        'guests' => false,                           // the public chat: also 'guest_middleware'
        'widget' => false,                           // no widget.js route: the front end has @rekhu/assistant-widget
    ]);
});
```

Point the widget or your own chat at that address (`endpoint`). `RekhuAssistant::ignoreRoutes()` in a service provider's `register()` does the same as `REKHU_ASSISTANT_ROUTES=false`.

### Translations

What your users read when something goes wrong (the assistant is unavailable, a message is empty, a visitor reached a cap) comes from the package's language file. Publish it to translate or reword it:

```bash
php artisan vendor:publish --tag=rekhu-assistant-lang
```

The file lands in `lang/vendor/rekhu-assistant/en/messages.php`; add a folder per language next to `en`. The assistant itself answers in the user's language.

### Errors on the chat routes

The chat routes always answer errors as JSON, also those of your own middleware: a sign-in that expired is a `401`, a CSRF token that expired a `419`, a cap a `429`, each with a `message`. The widget shows that message, and asks the user to reload on `401` and `419`.

## Commands

| Command | What it does |
|---|---|
| `php artisan rekhu:assistant-install --key=agk_…` | Checks the key with Rekhu, writes it to `.env`, publishes the config and creates the help folder. |
| `php artisan rekhu:assistant` | Shows your credit, lists the actions, pages and help topics, says whether reports are on, and tests the connection to Rekhu. |
| `php artisan rekhu:assistant --user=12` | The same, as one user: only what that user may use. |
| `php artisan rekhu:assistant:try list_orders --user=12 --locale=ar --input='{"status":"open"}'` | Runs one action as that user and language, exactly as the chat does, and shows what the assistant reads of the result. |
| `php artisan rekhu:assistant:check --user=12 --locale=ar` | Lists every action with how it runs (`reads`, `confirms`, `changes at once`) and finds what makes the assistant answer badly: unclear actions, results it cannot read whole, lists without paging, records looked up by another key; and in the actions file, entries without a route, actions defined in the code too, deleting without a click, and new entries waiting for you. Fails with problems, so it can run in CI. |
| `php artisan make:assistant-tool OverdueInvoices` | Makes a [Tool class](#tool-classes) in `app/Assistant/Tools`. |
| `php artisan rekhu:assistant:scan` | Rekhu reads the routes (never records) and proposes actions in [`assistant/actions.php`](#the-actions-file): new ones off, yours kept. `--only`, `--no-code`, `--no-knowledge`, `--dry-run`, `--restore` (with `--force`). |
| `php artisan rekhu:assistant:test --user=12` | Asks the questions in `assistant/questions.php` as that user and checks each used the expected action. Fails when one does not, so it can run in CI. |

## When an answer is wrong

The assistant reads your app through its actions. When an answer is wrong, it is almost always what an action gave it: refused, too long to read whole, or another record than you meant. Four tools show you which.

**The chat log.** Every question, every action the assistant ran with its input, outcome and time, and every failure, one line each in `storage/logs/rekhu-assistant-YYYY-MM-DD.log`, next to Laravel's own log:

```
[2026-10-25 19:50:21] production.INFO: question {"conversation":"830df1db-…","user":"12","text":"Is order 1042 shipped?"}
[2026-10-25 19:50:24] production.INFO: action {"conversation":"830df1db-…","user":"12","action":"show_order","input":{"order":1042},"ok":true,"ms":57,"size":628}
[2026-10-25 19:50:27] production.INFO: answer {"conversation":"830df1db-…","user":"12","steps":2,"chars":106,"stop":"end_turn"}
```

A failed action is a `WARNING` with the reason the assistant got (`"error":"that record does not exist, or the user cannot see it"`). Users are logged by their id, never by name. What actions returned stays out unless `log.results` is on, since it can hold personal data. Turn it off with `REKHU_ASSISTANT_LOG=false`, keep fewer days with `log.days`, or write to one of your own logging channels with `REKHU_ASSISTANT_LOG_CHANNEL`.

**The developer view.** In your local environment, under each answer, the chat shows which actions it ran, their input, how long they took, and the error or the result the assistant read. `REKHU_ASSISTANT_DEBUG=true` turns it on elsewhere, for example on staging, and `false` turns it off. Visitors of the public chat never see it. A chat of your own gets the same as `debug` events (see PROTOCOL.md).

**Try one action.** Run it as a user, in their language, with the input the assistant gave:

```bash
php artisan rekhu:assistant:try show_branch --user=12 --locale=ar --input='{"branch":10}'
```

```
show_branch as user 12, in ar · GET /api/branches/{branch}
Input  {"branch":10}
Refused in 33 ms: that record does not exist, or the user cannot see it
```

**Check every action.** Before your users find it:

```bash
php artisan rekhu:assistant:check --user=12 --locale=ar
```

```
  ! find_customer
      problem It returns 369,954 characters; the assistant reads 29,929. Keep only what it needs with fields: [...], or return fewer per page.
      hint    It returns 5661 rows without paging: the assistant cannot tell whether there are more. Paginate it, or return the total.
  ! show_shop
      hint    {shop} is looked up by its code, not by id. Make sure the action that lists them gives the assistant that value, and calls it the id.
```

**What these usually point to:**

| What you see | Usually | What to do |
|---|---|---|
| "that record does not exist" for a record that does | The list gave one id and the route looks the record up by another: a slug, a code, a `row_id`, or the same id in another language | Let the list return the value the route takes, as `id` |
| Wrong totals, or "only some" of the records | The result was longer than the assistant reads, or a list without paging | `fields: [...]`, fewer per page, or the total in the result |
| Filters ignored, always the same answer | A service the action uses was built once and kept the first request it saw (a singleton that reads the request in its constructor). The package builds the controller afresh for every call, but not the services it gets | Read the filters from `$request` in the method, or pass them to the service as arguments |
| The answer is right in one language, wrong in another | Records or texts looked up by the request's language | Run `try` and `check` with `--locale` for each language |
| An action is never used | It is not offered to that user, or its description does not say when to use it | `rekhu:assistant --user=…`, then a clearer description |

## Troubleshooting

| What you see | What to do |
|---|---|
| No chat button | The tag shows for signed-in users (and for visitors with `REKHU_ASSISTANT_GUESTS=true`). Check that it is in the layout this page uses. |
| "Your session has ended" | The chat got a 401 or 419: the sign-in or the CSRF token expired. In API mode, check the token and `REKHU_ASSISTANT_MIDDLEWARE`. |
| An action is missing | Run `php artisan rekhu:assistant --user=<id>`. A `can:` middleware hides an action from users who may not use it. |
| A wrong or odd answer | See [When an answer is wrong](#when-an-answer-is-wrong): the chat log, the developer view, `rekhu:assistant:try` and `rekhu:assistant:check`. |
| "The assistant is not available right now" | The project's assistant is paused or at its monthly limit, your Rekhu credit is used up, the app could not reach Rekhu, or the key is wrong. The app's log says which; `php artisan rekhu:assistant` checks the key and the credit. |
| CORS errors in the browser | In API mode, add `rekhu/assistant/*` to `paths` and your front end's domain to `allowed_origins` in `config/cors.php`. |

## Testing

```bash
composer install
composer test
composer lint:check
```

The tests fake Rekhu, so they need no key and no network.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for what changed in each version.

## Licence

Licensed, not sold, to holders of a Rekhu account under the [Rekhu Terms of Service](https://rekhu.com/terms). See [LICENSE.txt](LICENSE.txt).
