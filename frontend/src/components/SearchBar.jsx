export default function SearchBar({ value, onChange }) {
  return (
    <input
      className="search"
      type="search"
      placeholder="Search vehicle number, owner, mobile or email"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}