// All custom Campmania GraphQL fragments and queries

export const PRODUCT_WITH_MODES_FRAGMENT = `#graphql
  fragment ProductWithModes on Product {
    id
    handle
    title
    description
    descriptionHtml
    tags
    vendor
    featuredImage {
      id url altText width height
    }
    images(first: 8) {
      nodes { id url altText width height }
    }
    priceRange {
      minVariantPrice { amount currencyCode }
    }
    variants(first: 10) {
      nodes {
        id title availableForSale
        price { amount currencyCode }
        compareAtPrice { amount currencyCode }
        selectedOptions { name value }
      }
    }
    availableToPurchase: metafield(namespace: "custom", key: "available_to_purchase") {
      value
    }
    purchasePrice: metafield(namespace: "custom", key: "purchase_price") {
      value
    }
    builderEnabled: metafield(namespace: "gear_builder", key: "builder_enabled") {
      value
    }
    itemType: metafield(namespace: "gear_builder", key: "item_type") {
      value
    }
    thumbnailPriority: metafield(namespace: "gear_builder", key: "thumbnail_priority") {
      value
    }
    capacityClass: metafield(namespace: "gear_builder", key: "capacity_class") {
      value
    }
    capacityLiters: metafield(namespace: "gear_builder", key: "capacity_liters") {
      value
    }
    durationFit: metafield(namespace: "gear_builder", key: "duration_fit") {
      value
    }
  }
` as const;

export const PRODUCT_WITH_MODES_QUERY = `#graphql
  ${PRODUCT_WITH_MODES_FRAGMENT}
  query ProductWithModes(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...ProductWithModes
    }
  }
` as const;

export const PACKAGE_QUERY = `#graphql
  query Package(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      id handle title tags
      description
      featuredImage { id url altText width height }
      priceRange { minVariantPrice { amount currencyCode } }
      variants(first: 5) {
        nodes {
          id title availableForSale
          price { amount currencyCode }
          selectedOptions { name value }
        }
      }
      includedItems: metafield(namespace: "custom", key: "included_items") { value }
      includedHandles: metafield(namespace: "custom", key: "included_product_handles") { value }
      kitSummary: metafield(namespace: "custom", key: "kit_summary") { value }
    }
  }
` as const;

export const KIT_ITEMS_QUERY = `#graphql
  query KitItems(
    $query: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    products(first: 20, query: $query) {
      nodes {
        id handle title
        featuredImage { id url altText width height }
        priceRange { minVariantPrice { amount currencyCode } }
        variants(first: 3) {
          nodes {
            id title availableForSale
            price { amount currencyCode }
            selectedOptions { name value }
          }
        }
        builderEnabled: metafield(namespace: "gear_builder", key: "builder_enabled") { value }
        itemType: metafield(namespace: "gear_builder", key: "item_type") { value }
        thumbnailPriority: metafield(namespace: "gear_builder", key: "thumbnail_priority") { value }
      }
    }
  }
` as const;

export const ALL_PACKAGES_QUERY = `#graphql
  query AllPackages(
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: "trail-packages") {
      id title
      products(first: 20, sortKey: TITLE) {
        nodes {
          id handle title tags
          featuredImage { id url altText width height }
          priceRange { minVariantPrice { amount currencyCode } }
          kitSummary: metafield(namespace: "custom", key: "kit_summary") { value }
          includedItems: metafield(namespace: "custom", key: "included_items") { value }
        }
      }
    }
  }
` as const;

export const HOMEPAGE_QUERY = `#graphql
  query Homepage(
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    packages: collection(handle: "trail-packages") {
      products(first: 3, sortKey: TITLE) {
        nodes {
          id handle title tags
          featuredImage { id url altText width height }
          priceRange { minVariantPrice { amount currencyCode } }
          kitSummary: metafield(namespace: "custom", key: "kit_summary") { value }
        }
      }
    }
    gear: collection(handle: "individual-gear") {
      products(first: 6, sortKey: TITLE) {
        nodes {
          id handle title tags
          featuredImage { id url altText width height }
          priceRange { minVariantPrice { amount currencyCode } }
          availableToPurchase: metafield(namespace: "custom", key: "available_to_purchase") { value }
          itemType: metafield(namespace: "gear_builder", key: "item_type") { value }
          thumbnailPriority: metafield(namespace: "gear_builder", key: "thumbnail_priority") { value }
        }
      }
    }
  }
` as const;

export const GEAR_COLLECTION_QUERY = `#graphql
  query GearCollection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $after: String
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id handle title description
      image { id url altText width height }
      products(first: $first, after: $after, sortKey: TITLE) {
        nodes {
          id handle title tags
          featuredImage { id url altText width height }
          priceRange { minVariantPrice { amount currencyCode } }
          availableToPurchase: metafield(namespace: "custom", key: "available_to_purchase") { value }
          purchasePrice: metafield(namespace: "custom", key: "purchase_price") { value }
          itemType: metafield(namespace: "gear_builder", key: "item_type") { value }
        }
        pageInfo { hasNextPage endCursor hasPreviousPage startCursor }
      }
    }
  }
` as const;
