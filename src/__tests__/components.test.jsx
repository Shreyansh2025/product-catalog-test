import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchBar } from "@/components/SearchBar";
import { FilterPanel } from "@/components/FilterPanel";
import ProductCard from "@/components/ProductCard";
import { CartDrawer } from "@/components/CartDrawer";
import { ProductModal } from "@/components/ProductModal";

describe("UI & Accessibility component tests", () => {
  it("SearchBar uses the required title placeholder and clears search on button click", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onClear = vi.fn();

    render(
      <SearchBar value="Laptop" onChange={onChange} onClear={onClear} />
    );

    const input = screen.getByPlaceholderText("Search products by title...");
    expect(input).toBeInTheDocument();

    const clearBtn = screen.getByRole("button", { name: "Clear search" });
    await user.click(clearBtn);
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("FilterPanel renders Rating: Low to High, category count badge, price alert, and unique IDs", async () => {
    const user = userEvent.setup();
    const onSwapPrices = vi.fn();

    render(
      <div>
        <FilterPanel
          categories={["beauty", "fragrances"]}
          selectedCategories={["beauty", "fragrances"]}
          onToggleCategory={vi.fn()}
          minPrice="300"
          maxPrice="100"
          onMinPriceChange={vi.fn()}
          onMaxPriceChange={vi.fn()}
          onSwapPrices={onSwapPrices}
          sortBy="rating-asc"
          onSortChange={vi.fn()}
          onClearFilters={vi.fn()}
          hasActiveFilters
        />
        <FilterPanel
          inDrawer
          categories={["beauty"]}
          selectedCategories={[]}
          onToggleCategory={vi.fn()}
          minPrice=""
          maxPrice=""
          onMinPriceChange={vi.fn()}
          onMaxPriceChange={vi.fn()}
          sortBy=""
          onSortChange={vi.fn()}
          onClearFilters={vi.fn()}
        />
      </div>
    );

    // Both panels should have unique select IDs
    const selects = screen.getAllByLabelText("Sort by");
    expect(selects).toHaveLength(2);
    expect(selects[0].id).not.toBe(selects[1].id);

    // Rating: Low to High option exists
    expect(
      screen.getAllByRole("option", { name: "Rating: Low to High" }).length
    ).toBeGreaterThan(0);

    // Selected category count badge
    expect(screen.getByText("2 selected")).toBeInTheDocument();

    // Invalid price range alert + Swap button
    expect(screen.getByRole("alert")).toHaveTextContent(
      /min price exceeds max price/i
    );
    await user.click(screen.getByRole("button", { name: "Swap" }));
    expect(onSwapPrices).toHaveBeenCalledTimes(1);
  });

  it("ProductCard renders semantic article, review count, disabled out-of-stock state, and image error fallback", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onAddToCart = vi.fn();

    const product = {
      id: 1,
      title: "Wireless Speaker",
      category: "mobile-accessories",
      price: 89.99,
      rating: 4.6,
      stock: 0,
      thumbnail: "https://example.com/broken.png",
      reviews: [{ rating: 5 }, { rating: 4 }],
    };

    const { container } = render(
      <ProductCard
        product={product}
        onSelect={onSelect}
        onAddToCart={onAddToCart}
      />
    );

    // Semantic article element
    expect(container.querySelector("article")).toBeInTheDocument();
    // Rating and review count
    expect(screen.getByText("4.6")).toBeInTheDocument();
    expect(screen.getByText("(2)")).toBeInTheDocument();

    // Out-of-stock button is disabled
    const addButton = screen.getByRole("button", {
      name: /wireless speaker is out of stock/i,
    });
    expect(addButton).toBeDisabled();

    // Clicking title button opens details
    await user.click(screen.getByRole("button", { name: "Wireless Speaker" }));
    expect(onSelect).toHaveBeenCalledWith(product);

    // Simulate broken image -> swaps cleanly to fallback img role without broken <img>
    const img = screen.getByAltText("Wireless Speaker");
    fireEvent.error(img);
    expect(screen.queryByAltText("Wireless Speaker")).not.toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Wireless Speaker" })
    ).toBeInTheDocument();
  });

  it("CartDrawer never shows applied-coupon success and removal warning simultaneously and closes on Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const item = {
      id: 1,
      title: "Pro Monitor",
      price: 550,
      stock: 4,
      quantity: 1,
      thumbnail: "",
    };

    const { rerender } = render(
      <CartDrawer
        isOpen
        onClose={onClose}
        items={[item]}
        coupon="SAVE10"
        couponFeedback={{
          type: "removed",
          message: "SAVE10 was automatically removed",
        }}
        subtotal={550}
        discount={55}
        total={495}
        itemCount={1}
        onUpdateQuantity={vi.fn()}
        onRemoveItem={vi.fn()}
        onClearCart={vi.fn()}
        onApplyCoupon={vi.fn()}
        onRemoveCoupon={vi.fn()}
      />
    );

    // When coupon is SAVE10, applied state shows and removal warning must NOT render
    expect(screen.getByText(/SAVE10 applied/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/automatically removed/i)
    ).not.toBeInTheDocument();
    expect(screen.getByText("$495.00")).toBeInTheDocument();

    // When coupon is removed due to subtotal drop, removal warning shows and applied state disappears
    rerender(
      <CartDrawer
        isOpen
        onClose={onClose}
        items={[{ ...item, price: 400 }]}
        coupon=""
        couponFeedback={{
          type: "removed",
          message:
            "SAVE10 was automatically removed because your subtotal dropped below $500.00.",
        }}
        subtotal={400}
        discount={0}
        total={400}
        itemCount={1}
        onUpdateQuantity={vi.fn()}
        onRemoveItem={vi.fn()}
        onClearCart={vi.fn()}
        onApplyCoupon={vi.fn()}
        onRemoveCoupon={vi.fn()}
      />
    );

    expect(screen.getByText(/automatically removed/i)).toBeInTheDocument();
    expect(screen.queryByText(/SAVE10 applied/i)).not.toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("ProductModal handles layered Escape for full-size image zoom before closing modal", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <ProductModal
        product={{
          id: 5,
          title: "Smart Desk Lamp",
          price: 75,
          rating: 4.7,
          stock: 8,
          images: ["https://example.com/lamp1.png"],
          thumbnail: "https://example.com/lamp1.png",
          description: "Minimalist adjustable LED desk lamp.",
          reviews: [
            {
              reviewerName: "Alex",
              rating: 5,
              comment: "Great lighting!",
              date: "2026-01-10T00:00:00.000Z",
            },
          ],
        }}
        onClose={onClose}
        onAddToCart={vi.fn()}
        quantityInCart={0}
      />
    );

    // Open full-size image zoom
    await user.click(
      screen.getByRole("button", {
        name: /view full-size image of smart desk lamp/i,
      })
    );
    expect(
      screen.getByRole("dialog", { name: /full-size preview/i })
    ).toBeInTheDocument();

    // First Escape closes zoomed image only
    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: /full-size preview/i })
    ).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    // Second Escape closes the product modal
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
