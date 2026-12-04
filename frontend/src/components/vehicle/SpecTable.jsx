/**
 * Renders a vehicle's key specifications as a clean 2-column grid.
 * Accepts both the flat listing fields and the nested `specs` object.
 */
const SpecTable = ({ vehicle }) => {
  const {
    brand, model, variant, year, category,
    fuel, transmission, mileage, color,
    specs = {},
  } = vehicle;

  const baseSpecs = [
    { label: 'Brand',        value: brand },
    { label: 'Model',        value: model },
    { label: 'Variant',      value: variant },
    { label: 'Year',         value: year },
    { label: 'Category',     value: category },
    { label: 'Fuel Type',    value: fuel },
    { label: 'Transmission', value: transmission },
    { label: 'Mileage',      value: mileage },
    { label: 'Colour',       value: color },
  ].filter(({ value }) => value !== undefined && value !== '');

  const extraSpecs = Object.entries(specs).map(([label, value]) => ({
    label,
    value: String(value),
  }));

  const all = [...baseSpecs, ...extraSpecs];

  if (!all.length) return null;

  return (
    <div>
      <h2 className="text-base font-semibold text-neutral-900 mb-3">Specifications</h2>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0 border border-neutral-200 rounded-lg overflow-hidden">
        {all.map(({ label, value }, i) => (
          <div
            key={label}
            className="flex items-start justify-between px-4 py-3 border-b border-neutral-100 last:border-b-0"
          >
            <dt className="text-xs text-neutral-500 font-medium w-28 flex-shrink-0">{label}</dt>
            <dd className="text-xs text-neutral-900 text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default SpecTable;
