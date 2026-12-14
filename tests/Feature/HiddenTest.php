<?php

declare(strict_types=1);

namespace Rekhu\Assistant\Tests\Feature;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Rekhu\Assistant\Attributes\Tool as ToolAttribute;
use Rekhu\Assistant\Catalogue\Actions;
use Rekhu\Assistant\Concerns\HidesFromAssistant;
use Rekhu\Assistant\RekhuAssistant;
use Rekhu\Assistant\Runtime\Dispatcher;
use Rekhu\Assistant\Tests\TestCase;
use Rekhu\Assistant\Tool;

final class HiddenTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        RekhuAssistant::tools([CheapestProduct::class, ProductPair::class, RepriceProduct::class]);
    }

    protected function defineRoutes($router): void
    {
        $router->get('/api/products', [HiddenController::class, 'index'])->name('products.index');
    }

    public function test_a_model_leaves_its_hidden_columns_out_only_for_the_assistant(): void
    {
        $this->assertSame(['name' => 'Flyer', 'price' => 12, 'cost_price' => 7, 'supplier' => ['name' => 'Paper Co', 'api_token' => 'abc']],
            HiddenController::product()->toArray());

        $this->assertSame(['ok' => true, 'result' => ['data' => [['name' => 'Flyer', 'price' => 12, 'supplier' => ['name' => 'Paper Co', 'api_token' => 'abc']]]]], $this->outcome('list_products'));
        $this->assertSame(['ok' => true, 'result' => ['name' => 'Flyer', 'price' => 12, 'supplier' => ['name' => 'Paper Co', 'api_token' => 'abc']]], $this->outcome('cheapest_product'));
        $this->assertSame(['ok' => true, 'result' => ['product' => ['name' => 'Flyer', 'price' => 12, 'supplier' => ['name' => 'Paper Co', 'api_token' => 'abc']], 'count' => 1]], $this->outcome('product_pair'));
        $this->assertFalse(RekhuAssistant::acting());
    }

    public function test_the_config_hides_fields_from_every_result_at_any_depth(): void
    {
        config(['rekhu-assistant.hidden' => ['price', '*_token']]);

        $this->assertSame(['ok' => true, 'result' => ['data' => [['name' => 'Flyer', 'supplier' => ['name' => 'Paper Co']]]]], $this->outcome('list_products'));
    }

    public function test_hiding_leaves_the_result_cards_own_message_and_page(): void
    {
        config(['rekhu-assistant.hidden' => ['message', 'page', 'price']]);

        $this->assertSame(['ok' => true, 'result' => ['message' => 'Price changed.', 'page' => '/products/1', 'product' => ['name' => 'Flyer']]], $this->outcome('reprice_product'));
    }

    /** The outcome of one action, run as the test user. */
    private function outcome(string $name): array
    {
        $outer = Request::create('/rekhu/assistant/chat', 'POST');
        $outer->setUserResolver(fn () => $this->user());

        return Dispatcher::run(Actions::for($this->user())[$name], [], $outer);
    }
}

class HiddenProduct extends Model
{
    use HidesFromAssistant;

    protected $guarded = [];

    protected $hidden = ['secret'];

    protected $hiddenFromAssistant = ['cost_price'];
}

class HiddenController extends Controller
{
    /** A product as the app has it. */
    public static function product(): HiddenProduct
    {
        return new HiddenProduct(['name' => 'Flyer', 'price' => 12, 'cost_price' => 7, 'secret' => 'x', 'supplier' => ['name' => 'Paper Co', 'api_token' => 'abc']]);
    }

    #[ToolAttribute('Lists the products with their price', name: 'list_products')]
    public function index()
    {
        return response()->json(['data' => [self::product()]]);
    }
}

class RepriceProduct extends Tool
{
    protected string $description = 'Changes the price of a product and says so';

    protected bool $confirm = false;

    public function handle(): array
    {
        return ['message' => 'Price changed.', 'page' => '/products/1', 'product' => ['name' => 'Flyer', 'price' => 12, 'message' => 'internal']];
    }
}

class ProductPair extends Tool
{
    protected string $description = 'A product inside a list of its own, with a count';

    protected bool $readonly = true;

    public function handle(): array
    {
        return ['product' => HiddenController::product(), 'count' => 1];
    }
}

class CheapestProduct extends Tool
{
    protected string $description = 'The cheapest product with its price';

    protected bool $readonly = true;

    public function handle(): HiddenProduct
    {
        return HiddenController::product();
    }
}
