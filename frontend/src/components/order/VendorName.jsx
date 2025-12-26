const getVendorName = (restaurantNames, items) => {
  if (restaurantNames && restaurantNames.length > 0) {
    return restaurantNames.join(", "); // Join multiple restaurant names with commas
  }
  // Fallback to getting from first menu item if restaurantNames not available
  if (items && items.length > 0 && items[0].menuItem?.vendor) {
    return items[0].menuItem.vendor;
  }
  return "Unknown Vendor";
};

export default function VendorName({
  restaurantNames,
  items,
  className = "",
}) {
  const fontSizeRegex =
    /text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)/;
  const hasFontSize = fontSizeRegex.test(className);
  const baseClass = hasFontSize
    ? "font-semibold text-[#2774AE] flex items-center gap-2 capitalize"
    : "text-xl font-semibold text-[#2774AE] flex items-center gap-2 capitalize";
  return (
    <h3 className={`${baseClass} ${className}`}>
      {getVendorName(restaurantNames, items)}
    </h3>
  );
}
