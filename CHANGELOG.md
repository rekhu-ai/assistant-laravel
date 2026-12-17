# Changelog

All notable changes to `rekhu/assistant-laravel`. Versions follow [semantic versioning](https://semver.org).

## 0.17.3 · 18 December 2026

- **Records are named with a link to their page.** When the assistant names an order, a quote, an invoice or another record that has a page of its own in the page list, it writes it as a link to that page. Several records come as a list, one per line, instead of a row of numbers in a sentence. Nothing to change in your app: it uses the pages the assistant already knows.
- **A confirm card always carries its sentence.** When the assistant calls an action that needs a confirmation without saying what it will do, no card is shown yet: the assistant is asked for the sentence and calls the action again, in the same answer. The user sees one card, with the sentence on it, and no explanation under the card. Should the sentence still be missing the second time, the card shows as it did before.
- Same as `@rekhu/assistant-node` 0.11.3.

## 0.17.2 · 15 December 2026

- **Hiding leaves the result card alone.** With `message` or `page` among the hidden fields, the card that says an action is done lost its text and its link. What the package itself reads at the top of a result (the card's `message`, its `page`, the cards an action shows) now stays; the same names deeper in the result are hidden as before.
- **`rekhu:assistant:check` finds a summary that cannot be called**: a class or method that does not exist, or a parameter that is neither `$input` nor `$user`.
- Same as `@rekhu/assistant-node` 0.11.2.

## 0.17.1 · 14 December 2026

- **An action that removes something shows its real values.** Under the assistant's sentence, the confirm card of a `DELETE` action lists what it will run with, so the user sees the values themselves before something is gone. Other cards keep the sentence alone.
- **Hidden fields stay hidden inside lists.** A Tool class that returns models inside an array (`['product' => $product]`) wrote them out after the hiding had ended, with their hidden columns. They are now written out while it holds.
- **A failing `summary` no longer ends the answer.** It is reported and left out; the card shows what it shows without one.
- **Codes read as words only for fields with a fixed list of values** (an `in:` rule or an enum). A name or a file name a person typed stays as typed. Your own names in `validation.values` apply as before.
- **Ids:** `customerID` and `userUuid` count as record ids; `tax_id`, `vat_id`, `national_id`, `passport_id` and their like are shown, since a person types them.
- The assistant's sentence is not written to the chat log or the developer view. A sentence that is no text is ignored, and the assistant is then asked to describe the action in its answer. An action with an input of its own named `what_will_happen` keeps it and gets no sentence.
- A language line that is a list no longer breaks the card. A result that only happens to have `status: file` is treated as a result. `rekhu:assistant:check` also finds `userId` among the hidden fields.
- `HidesFromAssistant` says in its own text what it covers: everything the action writes out while it runs. Keep index updates and cached copies out of the actions the assistant runs.
- The example front end shows the card's sentence. The widget it serves is `@rekhu/assistant-widget` 0.9.1.
- Same as `@rekhu/assistant-node` 0.11.1.

## 0.17.0 · 14 December 2026

- **The confirm card says it once, in plain words.** The assistant now writes what an action will do and for whom, with names and in the user's language, and that sentence is shown on the confirm card above the buttons. Until now the card listed the action's fields and the assistant explained the same again in a message under it.
  - The card no longer lists the action's fields next to that sentence. Rows you write yourself with `summary` still show under it.
  - The assistant no longer repeats the description under the card: at most one short line that the user can confirm.
  - Nothing to change in your actions. The sentence travels as an extra input of confirming actions (`what_will_happen`) that the package takes out before your action runs; your validation and your controller never see it.
- Front ends of your own: the confirm card has a `message` (markdown) to show above the buttons; `input` is empty unless you wrote rows. PROTOCOL.md says so. The widget it serves is `@rekhu/assistant-widget` 0.9.0.
- Same as `@rekhu/assistant-node` 0.11.0.

## 0.16.1 · 14 December 2026

- **Codes read as words on the confirm card.** A value such as `left_knee_front` is shown as "left knee front". Give it your own name with Laravel's value lines, per language: `'values' => ['injured_part' => ['left_knee_front' => 'Left knee, front']]` in `lang/xx/validation.php`.
- **A yes or no inside a record says what it is about.** `children: [{id: 12, absent: false}]` used to show "children: no"; it now shows "children: absent: no". A record that holds only an id still leaves no row.
- **Do not hide record ids from the assistant.** `hidden` and `HidesFromAssistant` take a field away from the assistant itself, so with `id` hidden it cannot tell the next action which record it is for. Users do not see ids either way: the confirm card leaves them out and the assistant does not write them. `php artisan rekhu:assistant:check` now reports record ids in the config's `hidden` as a problem.
- Same as `@rekhu/assistant-node` 0.10.1.

## 0.16.0 · 14 December 2026

- **The confirm card shows words, not data.** The card no longer prints the input as the code has it. Record ids are left out (`id`, `…_id`, `…Id`, also inside a list or a record), a list reads with commas, a switch reads yes or no in the user's language, and a field's name is the one in your `validation.attributes` language lines when there is one, else its words (`due_date` → "due date"). The action still runs with the whole input.
- **Say it yourself with a summary.** Where the input is mostly ids, write what the user reads on the card: a label and a text per row.
  - **Tool classes:** `public function summary(array $input, ?Authenticatable $user): ?array { return ['Child' => Child::find($input['child_id'])->name, 'Day' => 'today']; }`.
  - **Routes** (`#[Tool]`, the config's `actions.include`, `assistant/actions.php`): `summary: AttendanceSummary::class`, an invokable class (or `'Class@method'`) that gets `array $input` and `$user` and returns the rows.
- The assistant names in its answer who or what the action is for.
- **Hidden from the assistant.** Say which fields the assistant never reads, so they can never come back in an answer. Your pages and API keep them.
  - **Per model:** `use HidesFromAssistant;` with `protected $hiddenFromAssistant = ['cost_price', 'internal_note'];` on an Eloquent model. It works as `$hidden` does, but only while an action runs for the assistant.
  - **Everywhere:** `'hidden' => ['cost_price', '*_token']` in `config/rekhu-assistant.php` leaves those fields out of every action's result, at any depth.
  - Keep the ids of records the assistant has to act on: it needs them to call the next action, and it never shows them to the user.
- Front ends of your own: `input` on the confirm card is now a label and a text (or a number) per row; show them as they are. PROTOCOL.md says so. The widget it serves is `@rekhu/assistant-widget` 0.8.2.
- Same as `@rekhu/assistant-node` 0.10.0.

## 0.15.0 · 10 December 2026

- **Changes are confirmed by default.** An action that changes something now asks the user to click **Confirm** before it runs, unless you say otherwise. Until now only `DELETE` routes and actions with `confirm: true` did.
  - **Routes** (`#[Tool]`, the config's `actions.include`, `assistant/actions.php`): every verb but `GET` confirms. A `GET` runs at once, as before.
  - **Tool classes**: every class confirms and gets a result card, unless it says it only reads with the new `protected bool $readonly = true;`. A reading tool then runs at once without a card, as before.
- **What you see after updating.** Your `POST`, `PUT` and `PATCH` actions that had no `confirm` now show a confirm card first, and so does every Tool class in `app/Assistant/Tools` until you mark the reading ones.
  - To keep a route action without confirmation, add one line: `confirm: false` on its `#[Tool]`, or `'confirm' => false` on its entry in the config or in `assistant/actions.php`.
  - A Tool class that only reads: add `protected bool $readonly = true;`. A Tool class that changes something and should still run at once: add `protected bool $confirm = false;`.
  - An explicit `confirm` always wins, so `confirm: true` you already wrote keeps working and can stay or go.
- **The scan follows the default.** `php artisan rekhu:assistant:scan` writes no `confirm` line where the route already decides it, and never writes `'confirm' => false`: that is yours to add. Entries already in your file are not changed.
- **Check and make.** `php artisan rekhu:assistant:check` lists every action with how it runs: `reads`, `confirms` or `changes at once`. `php artisan make:assistant-tool` writes a tool with `$readonly = true` to remove when it changes something.
- Same as `@rekhu/assistant-node` 0.9.0.

## 0.14.2 · 10 December 2026

- **Print guidance only with Seshat.** How to speak about a print file (size at its resolution, page size and bleed, colour mode) left the instructions of every app: it is there only when the app installed the Seshat knower (`php artisan rekhu:core --install=seshat`). Apps that have nothing to do with print no longer get it.
- **Web lookups per tenant.** The daily web lookups count per owner of the conversation, so with `tenantUsing()` user 3 of one tenant never uses up the lookups of user 3 of another.
- The comment on the platform call names no model maker. The widget it serves is `@rekhu/assistant-widget` 0.8.1.
- Same as `@rekhu/assistant-node` 0.8.2.

## 0.14.1 · 11 November 2026

- **Examples use invented names.** The web lookup example uses invented domains (`www.paper-supplier.example`, `*.paper-specs.example`), the help pages of the example app name no carrier, and the Rekhu Machines examples name no make.
- The README and PROTOCOL.md describe the package as it is, without version history. The troubleshooting row for filters that are ignored says what causes it: a service that kept the first request it saw.

## 0.14.0 · 11 November 2026

- **Conversation history.** Your users find their earlier conversations again, in a list next to the chat (the widget 0.8 shows it): open one and go on in it, search, rename and delete.
  - Conversations are kept in your database once you run `php artisan migrate` (the package brings the migration), for 90 days after their last message (`conversations.keep_days`). Without the migration they stay in the cache as before.
  - The package removes older conversations once a day with your scheduler; `php artisan rekhu-assistant:prune` does it by hand.
  - `GET …/chat/conversations` comes in pages (`limit`, `before`, `next`) and searches titles and the user's own questions (`q`). Each item says how many questions it has, also after the oldest turns were dropped.
  - `PATCH …/chat/conversations/{id}` renames one; `DELETE …/chat/conversations/{id}` deletes one. The chat's `GET` says `"history": true` for a signed-in user.
- **Your own store** keeps working as it is. Implement `Rekhu\Assistant\Contracts\ConversationHistory` (`page`, `rename`) as well to give your users paging, search and renaming.
- Same as `@rekhu/assistant-node` 0.8.0.

## 0.13.1 · 8 November 2026

- **Europe-only accounts:** when the Rekhu account behind the app processes data in Europe only and a model call cannot be served in the EU, the user reads that the assistant is not available under the app's privacy setting and is asked to tell the app's administrator, in English, Arabic or Dutch, instead of being asked to try again. The log names the cause and where to change it.

## 0.13.0 · 6 November 2026

For multi-tenant apps (a users table per tenant) and apps whose customers resell the chat:

- **Tenants kept apart.**
  - With `tenantUsing()`, a conversation belongs to the tenant and the user together (`tenant:{id}|App\Models\User:3`). User 3 of one tenant never sees, lists or continues user 3's conversations of another, and their report limits and message limit are separate too.
  - Apps without `tenantUsing()` keep their keys.
- **Later work in the right tenant:** `RekhuAssistant::restoreTenantUsing(fn (array $tenant) => …)` runs before queued work (a report sent again), with the tenant kept, so a database per tenant is switched first.
- **Tool classes of several steps:**
  - `$this->route('route.name', $input)` runs a route of the app as the chat's user (its middleware, permissions and validation), with the same `ok / result / error` shape.
  - `$this->conversation()` and `$this->attachment($id)` give the conversation and its files.
- **Progress from a tool:** `$this->step('Comparing 120 offers…')` and `$this->card('offers', $data)` show while the tool runs; the assistant reads only the final result.
- **Usage per action:** `$this->usage('preflight', 1)` in a Tool class, or `Usage::attach($result, 'preflight', 1)` in a route's result. It ends up in `AnswerCompleted::$actionUsage` with the action's name, to bill with the tokens.
- **On or off per tenant:** `RekhuAssistant::enabledUsing(fn ($user, $tenant, $scope) => …)`. Off, the chat answers 403 with `available: false`, and the widget shows nothing.
- **White-label:**
  - `brand.rekhu` false: nothing in the chat names Rekhu or its knowers, neither the cards nor the assistant's words.
  - `RekhuAssistant::brandUsing(fn ($tenant) => ['name' => …, 'logo' => …, 'colors' => ['accent' => '#…']])` sets the look per tenant; the widget applies it.
- Widget 0.7.0.

## 0.12.0 · 6 November 2026

- **Rekhu's knowers in the chat.** With `rekhu/core` and its knowers installed, the assistant uses them by itself, for the user's tenant:
  - **Seshat** checks the print file the user attached against what was ordered, shows a card with the findings, a proof of the page and a Fix button, fixes it, and hands over the print-ready file as a download.
  - **Rekhu Machines** identifies, checks and chooses printing machines and answers questions about them.
  - Turn them off with `knowers.enabled`; visitors only with `guests.knowers`.
- The knowers' cards speak the user's own language (the widget's locale) when the package has texts for it.
- Installs next to Guzzle 8 as well as 7, as Laravel 13 allows.
- Widget 0.6.1: a card of the app's own kind shows a picture sent as a data: URL.

## 0.11.0 · 5 November 2026

- **Usage per answer.** `AnswerCompleted` fires after every answer with the model, the input, output, cache-read and cache-write tokens of all its model calls, the number of calls, the actions, the tenant, user, conversation and scope: what an app needs to charge its own customers per answer. It also fires for an answer that broke off.
- **The model per plan.** `RekhuAssistant::modelUsing(fn ($user, $request, $scope) => …)` picks the model per request, by its name in the Rekhu account.
- **Chats of their own.** `scopes` in the config: each with its own instructions, its own actions (by pattern), its own model and web lookups; the chat request sends `scope`.
- **Cards of your own.** `Card::make('price', $data)` in an action's result shows a card of the app's own kind; the widget draws it with a renderer the page registers, or as a box with title, text, rows and buttons.
- **Your own conversation store.** `RekhuAssistant::conversationsUsing()` with a `ConversationStore` keeps conversations in the app's own tables; `GET …/chat/conversations` lists a user's conversations. The cache stays the default, with the same keys as before.
- **Files users attach.** Print files, pictures, lists, documents and zips (unpacked safely) with the message; the assistant reads pages, page and trim size, pixels, dpi, print size and colour mode, sees small pictures and PDFs itself, and hands a file to an action's upload field by its id.
- **Looking things up on the internet,** locked: only the sites the config names, reading only (no cookies, tokens or forms), never an address inside the network, limits per answer and per user a day, pages treated as data.
- Widget 0.6.0: paperclip and drag and drop, cards of the app's own kind, `scope`.

## 0.10.0 · 5 November 2026

- **Rekhu proposes the actions.** `php artisan rekhu:assistant:scan` reads the app's routes, the inputs they validate and the code of their controller methods (never its records), and writes `assistant/actions.php`: per route a description for the assistant, whether it needs the user's click, its inputs, the fields worth reading and a label, and whether Rekhu would offer it. Everything comes in off; the developer switches on what the assistant may do.
- **The actions file is the developer's.** A new scan sends only routes the file does not have, adds them off and marked new, marks entries whose route is gone, and never changes an entry that is there. `#[Tool]` and `actions.include` win over it and are never put in it. Only entries that are on are offered; a `DELETE` route still needs the user's click.
- **Kept in the Rekhu account.** The file each scan wrote is kept per environment and shown on the project's Assistant tab; `rekhu:assistant:scan --restore` writes it back. The scan drafts the project's knowledge there for the team to approve.
- **`rekhu:assistant:test --user=ID`** asks the questions in `assistant/questions.php` (the scan writes one per action) as that user and checks each used the expected action, and with `says` the words of the answer.
- **`rekhu:assistant:check`** also checks the actions file: entries without a route, actions defined in the code too, deleting without a click, new entries waiting for a decision, and says when there is no file.
- `actions.file` in the config sets another place for the file.

## 0.9.4 · 30 October 2026

- **Long requests finish instead of breaking the chat.** An answer cut off at its length (a request for dozens of files at once) runs none of its half-written actions; the assistant is told and goes on in smaller steps in the same turn. Before, the cut-off answer was stored as it was, and the model refused every next message in that conversation.
- **Stuck conversations go on.** A conversation stored with an action and no result for it is sent to the model without that action, so a chat that broke this way works again after the update.
- **When one answer's steps run out**, the user reads where it stopped and how to go on (say "continue", or ask for a few at a time) instead of an empty answer.
- **The user reads what a failure means for them:** try again in a minute (the model is busy), let the administrator of this app know (paused, at its monthly limit, or the plan needs attention), or start a new chat (the conversation was refused). The log says the technical reason, as before. In English, Arabic and Dutch.
- `max_tokens` is 16000 by default (was 4000): longer answers are no longer cut off. Set it lower in `config/rekhu-assistant.php` if you want.

## 0.9.3 · 29 October 2026

- **Models by name.** `REKHU_ASSISTANT_MODEL` takes a model's name as your Rekhu account lists it, and is empty by default: the assistant then answers with the account's default model.

## 0.9.2 · 27 October 2026

- **Start free.** The README says how to begin: [create a Rekhu account](https://rekhu.com/register?ref=assistant-laravel) and it starts with $10 credit, no card needed, with links to the docs and pricing.
- A missing or wrong key now says where to get one: the message links to sign-up, where a new account starts with $10 credit. `rekhu:assistant-install` shows the same line before it asks for the key.
- The README explains the public chat for a Flutter app or another API client: the settings, the address with `api/`, and what a 404, 419, 422 or 429 means.
- Widget 0.5.2.

## 0.9.1 · 25 October 2026

- Widget 0.5.1: the developer view labels each action's input and what the assistant read, scrolls long lines instead of breaking words, opens results at the top, and has a Copy button for bug reports.

## 0.9.0 · 25 October 2026

- **The chat log.** Every question, every action the assistant ran (its input, the outcome and how long it took), every answer and every failure, one line each in `storage/logs/rekhu-assistant-YYYY-MM-DD.log`, kept 14 days. Users are logged by their id; what actions returned stays out unless `log.results` is on. `REKHU_ASSISTANT_LOG=false` turns it off, `REKHU_ASSISTANT_LOG_CHANNEL` writes to one of your logging channels.
- **The developer view.** In the local environment, or with `REKHU_ASSISTANT_DEBUG=true`, the stream gets a `debug` event for each action the assistant ran: its input, the outcome, the time, and the error or the result it read. Widget 0.5.0 shows them under the answer. Never sent to visitors of the public chat.
- **`php artisan rekhu:assistant:try`.** Runs one action as a user and language, exactly as the chat does, and shows what the assistant reads of the result: `rekhu:assistant:try show_order --user=12 --locale=ar --input='{"order":1042}'`.
- **`php artisan rekhu:assistant:check`.** Finds what makes the assistant answer badly before users do: descriptions too short or too long, inputs without a meaning, records looked up by another key than their id or by a `resolveRouteBinding()` of their own, and, with `--user`, reading actions that are refused, longer than the assistant reads, lists without paging, or slow. Fails when it finds problems, so it can run in CI.
- `page` and `per_page` are described to the assistant without an `inputs` entry.
- The README has a section on finding out why an answer is wrong.

## 0.8.1 · 25 October 2026

- The examples for Tool classes, `inputs`, `fields` and `accessUsing()` in the README and the code are about a shop, like the rest of the guide.
- A refusal the app answers with an empty message (a 404 rendered as `{"message": ""}`) reached the assistant as an empty error, so it could not say why. A 403, 404 or 429 is now always told in words, and any other refusal with the app's own message or its status.

## 0.8.0 · 25 October 2026

- **Tool classes.** An action written for the assistant only, without a route or a controller: a summary, a short list, a figure across tables (overdue invoices, the revenue of one shop this month). `php artisan make:assistant-tool OverdueInvoices` makes one in `app/Assistant/Tools`, where every class is offered by itself to the users its `authorize()` allows. `handle()` gets the validated input as the request and returns an array, a model or collection, a JSON resource or a download. `RekhuAssistant::tools([...])` adds classes kept elsewhere; `tools.path` and `tools.namespace` move the folder.
- **Files.** An action that returns a download (`download()`, `streamDownload()`, Laravel Excel, a PDF) gives the user a Download button in the chat, with no signed route of your own. The file is kept in the cache, which all servers share, for `files.minutes` (15) and at most `files.max_mb` (20 MB); the link is signed and expires, and works from a front end that signs in with a token. The stream gets a `file` card. Widget 0.4.0 shows it.
- **`inputs` and `fields`.** `#[Tool(inputs: ['status' => 'paid, pending or failed'])]` says what an input means, so the description can stay short. `fields: ['id', 'name', 'address.city']` keeps only those fields of every record the action returns, so a resource made for a page needs no second, shorter route. Both work in `actions.include` and on Tool classes.
- **Shared rules.** `rules` takes a class too: a form request, or any class with `rules()`, so a list and its export share one set of filters. An input validated with `Rule::enum()` is offered with its values and what they mean (`308 paid`), from each case's `label()` or its name.
- **Results that fit.** A long result is no longer cut off in the middle of its JSON, which could lose its paging and make the assistant believe it had every row. A paginator's links are left out, and a list too long to read loses its last rows, with a note on how many it got.
- **`RekhuAssistant::accessUsing()`.** One rule for who may use the chat, beside its middleware; refused users get a 403 with a message in their language.
- **Answers.** The assistant reads lists to the end before it counts or sums, shows statuses in words, writes links as short Markdown labels, does not talk about the user's permissions, offers a file for long lists and draws charts (a ```` ```chart ```` block that widget 0.4.0 draws and `renderMessage()` renders for a chat of your own). Rules like these no longer need to be in `instructions`.
- An action's request gets the chat's user even when the app's auth guard has none yet (a console command, a test).
- Widget 0.4.0: the file card, charts, and `renderMessage()` and `renderChart()` for a chat of your own.

## 0.7.1 · 25 October 2026

- An action whose controller reads the request in its constructor (directly, or through a service it injects, such as a date filter) now gets the input of its own call. Laravel keeps a route's controller once it is built, and listing the actions builds it from the chat request, so such an action answered with its defaults every time: a revenue question for this month got the year, a list asked for a larger page got the default one. Each call now builds the controller afresh, and the app's next request does not reuse it either.

## 0.7.0 · 22 October 2026

- **Report a problem.** Under each answer the user can report what went wrong (the answer is wrong, it did not understand, the information is wrong, something else, or reasons of your own) and say what they expected. The report goes to the Reports section of the project's Assistant tab in the Rekhu account, linked to the conversation; no tables, routes or controllers of your own. It is built on the server from the conversation the package kept: the question, the answer, the conversation up to it and the actions the answer used with their input and outcome. What the actions returned is left out unless `reports.include_results` is on. Configure it under `reports` (reasons, comment length, an hourly limit per user, visitors). `Rekhu\Assistant\Events\AnswerReported` is dispatched for every report, for a copy of your own. When Rekhu cannot be reached the user is still thanked and the report is tried once more, on the queue when the app has one. `php artisan rekhu:assistant` says whether reports are on and whether Rekhu takes them.
- **Message ids.** Every message in the history has an `id` (`"m_7"`), the same for the life of the conversation, also after the oldest turns are dropped; an answer in several parts around actions is one message. The stream's `done` event names the answer just given. Conversations stored by an earlier version get their ids when they are opened. `POST <endpoint>/report` and the history's `report` are in PROTOCOL.md.
- **Laravel 10 and later.** The package now supports Laravel 10.48 and later: 10, 11, 12 and 13. It requires `guzzlehttp/guzzle`, which Laravel 10 does not install by itself. Laravel 10 and 11 are past their security support, so Composer flags them; upgrading the app is the real fix.
- Conversations are kept in the cache as JSON. With a cache store that unserializes no classes (`cache.serializable_classes => false`, the default in new Laravel apps) an action without input came back as an unreadable object and was sent to the model that way; it is now always `{}`. Conversations kept by an earlier version are read as before.
- Tested on PHP 8.5.
- Widget 0.3.0: the report link, form and thank-you (parts `report`, `report-link`, `report-form`, `report-reason`, `report-comment`, `report-send`, `report-cancel`, `report-thanks`; option `report: false`), `client.report()`, and the answer's id on `done`.

## 0.6.1 · 21 October 2026

- The chat shows tables: an answer that lists records in a Markdown table now reads as a table, not as lines of `|` characters. Widget 0.2.1.

## 0.6.0 · 19 October 2026

- **Your own routes.** `REKHU_ASSISTANT_ROUTES=false` (or `RekhuAssistant::ignoreRoutes()`) stops the package from registering its routes, and `RekhuAssistant::routes([...])` registers them in your own route file, inside your own group: your domain, prefix, middleware and name prefix, with `path`, `middleware`, `guests`, `guest_middleware` and `widget` as options. The assistant's own routes are never offered as pages, whatever their name prefix.
- The README's table for `#[Tool]` says what users read: `label`, never the description.
- **Examples and a guide.** `examples/` (on GitHub, not in what Composer installs) is a small shop wired up file by file: one action of each kind, a form request, the service provider, a config, your own routes, help topics, a Blade layout and a Nuxt chat on `createClient()`. The README's new section "Writing good actions" explains descriptions, labels, names, confirmation, and where help, knowledge and instructions go.

## 0.5.2 · 19 October 2026

- **What the user reads while an action runs.** `label` on `#[Tool]` and in `actions.include` (a text or one per language) is shown on the step line and on the action's cards. Without one the user reads a neutral "Working on it…" in their language; the description, which is written for the assistant, is no longer shown. "Looking in the help…" comes in the user's language too.

## 0.5.1 · 19 October 2026

- A key of another Rekhu product (Rekhu Builder's `laravel-dev` key, for one) is refused by `rekhu:assistant-install` and named by `rekhu:assistant`, with where to make an assistant key instead. Before, it was taken without a word, and the assistant's usage, limit and project knowledge did not apply.

## 0.5.0 · 18 October 2026

- **Actions from the config**: `actions.include` turns routes into actions by route name or `VERB uri`, without touching their controller (a vendor package's routes, generated code); `actions.exclude` blocks routes by name or uri pattern, whatever their attribute says. `rekhu:assistant` shows where each action comes from.
- **Quick questions**: `quick` in the config lists your own questions for a fresh chat, a text or one per language. A question with `needs` (action names) is only offered to users who may use one of those actions. The history answer carries them; your front end decides how they look.
- **Design your own chat**: the widget is 0.2.0, which can be styled completely (CSS variables and parts) or replaced by your own chat screen on its headless client.
- **Your project's knowledge** in the Rekhu account now reaches the assistant on every call: how it behaves and what it knows is kept there, next to `instructions` in the config.

## 0.4.1 · 18 October 2026

- `REKHU_ASSISTANT_ROUTE_PAGES=false` (`pages.routes`): an API with a front end of its own offers only that front end's pages, not Laravel's own GET routes such as export downloads or payment pages.
- The README says that `pagesUsing()` is also called without a user: for a visitor of the public chat and for `rekhu:assistant` without `--user`.
- **Arabic and Dutch.** What users read from the package (not available, limits, an empty message) comes in Arabic and Dutch as well as English, by the app's locale.
- **The greeting for a front end of its own.** The chat's history answer carries the greeting in the user's language, so a Nuxt, Next or mobile front end shows it without setting it again. `greeting` in the config can be one text per language: `['en' => 'Hi!', 'ar' => 'مرحباً!']`.
- The widget is 0.1.3: it follows a right-to-left page (it sits on the left and reads from right to left), its own words come in English, Arabic and Dutch (`texts` overrides them), and it shows the server's message when a request fails.

## 0.4.0 · 18 October 2026

- **Your own permission rule.** `RekhuAssistant::authorizeUsing(fn ($user, $route) => …)` tells the assistant which actions and pages a user may use, for apps that check rights their own way (Laratrust, Spatie, a permission per route name) instead of `can:` middleware. Each call is still checked by the route's own middleware.
- **Pages of a front end of its own.** A Nuxt, Next or mobile front end lists its pages under `pages.frontend.list` in the config, or from code with `RekhuAssistant::pagesUsing(fn ($user) => […])`, as the user may open them. They open at `pages.frontend.url` (`REKHU_ASSISTANT_FRONTEND_URL`), with `{placeholders}` filled in.
- **The chat's address from `.env`** (`REKHU_ASSISTANT_PATH`). An API whose CSRF exemption covers only `api/*` puts the chat under it, for example `api/rekhu/assistant`: Sanctum checks CSRF for requests from its stateful domains.

## 0.3.2 · 15 October 2026

- The install command and the config point to where keys are made now: the Connection tab of the app's project in the Rekhu account.

## 0.3.1 · 15 October 2026

- **Laravel 12 and 13.** Laravel 11 is no longer supported: its security support ended, and every Laravel 11 release now has open security advisories, so Composer refuses to install it. Apps on Laravel 11 keep 0.2.0 until they upgrade.
- CI on the current GitHub Actions runners.

## 0.3.0 · 15 October 2026

- **Errors as JSON on the chat routes**, also those of the app's own middleware. A sign-in that expired now answers `401` instead of redirecting to the login page (which failed with a `500` in apps without a `login` route); an expired CSRF token answers a JSON `419`. The widget can show both.
- **Translatable messages.** What users read on an error comes from `lang/vendor/rekhu-assistant`; publish it with `--tag=rekhu-assistant-lang`.
- **`max_message`** sets the longest message from a signed-in user (4000 characters).
- The chat endpoints are rebuilt as a small controller with middleware for the protocol, the visitor and the visitor caps, and a form request for the message. Routes, route names and protocol 1 are unchanged.
- The history leaves out what the app reports for the user (a confirmed action and its result) by how it is stored, no longer by its wording.
- The log points to the project's **Assistant** tab when the assistant is paused or at its limit.
- Tests (PHPUnit with Testbench, Rekhu faked), Pint, and CI on PHP 8.2 to 8.4 with Laravel 11 to 13.
- Requires `laravel/framework` instead of separate Illuminate components.

## 0.2.0 · 15 October 2026

- **Projects.** Usage and limits now belong to the app's project in the Rekhu account: keys per environment (local, staging, production), one monthly limit and a pause for the project's assistant, and alerts at 80% and 100%. One project at its limit no longer stops the developer's other projects.
- **Usage is tracked inside each project:** per user for a monolith, per tenant for a multi-tenant app, chosen when the project is created. It is no longer limited per tenant, and the same tenant name in two projects is no longer counted as one.
- Users of an app whose assistant is paused or at its limit read that the assistant is not available right now; the app's log says why.
- Removed the `paused_message` setting: there is no pause per customer any more.

## 0.1.2 · 15 October 2026

- When the Rekhu account's credit is used up, users now read that the assistant is not available, and the app's log says to top up. Before, they were told their account was paused.
- `rekhu:assistant-install` and `rekhu:assistant` show the account's credit, and warn when it is empty.
- The documentation says that the account needs credit, in the requirements, in step 1 and in troubleshooting.

## 0.1.1 · 15 October 2026

- The documentation in full: getting started in five steps, a section per setup (Blade, Livewire, Inertia, an API with Nuxt, Next or a mobile app), every attribute and setting, how it works, security and troubleshooting.

## 0.1.0 · 15 October 2026

The first release.

- **Actions** from controller routes marked `#[Tool]`, run in the same request as the signed-in user, with the app's middleware, policies and validation. The input schema comes from the form request's rules.
- **Confirmations** held on the server: only the user's click on the card runs an action. Every `DELETE` route asks for one.
- **Pages** from named GET routes, filtered per user; `#[Page]` gives one a label and a description.
- **Help** from markdown files in `resources/rekhu/help`.
- **The widget** as `<x-rekhu-assistant />`, served by the package: no npm, no build step. Answers in the user's language.
- **API mode** with `REKHU_ASSISTANT_MIDDLEWARE=api,auth:sanctum`, for Nuxt, Next and mobile front ends using `@rekhu/assistant-widget`.
- **The public chat** for visitors with `REKHU_ASSISTANT_GUESTS=true`: actions marked `guests: true`, an anonymous id per visitor, caps per visitor, per IP address and per day.
- **Customers**: `RekhuAssistant::tenantUsing()` names the company of a user, so the Rekhu account shows usage, limits and a pause per company.
- **Protocol 1** between the widget and the package, documented in `PROTOCOL.md`.
- Commands `rekhu:assistant-install` and `rekhu:assistant`.
