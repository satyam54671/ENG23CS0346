import { ToggleButton, ToggleButtonGroup } from "@mui/material";

interface NotificationFilterProps {
  value: string;
  onChange: (value: string) => void;
}

const filters = ["All", "Placement", "Result", "Event"];

export function NotificationFilter({ value, onChange }: NotificationFilterProps) {
  const handleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ) => {
    if (newValue !== null) {
      onChange(newValue);
    }
  };

  return (
    <ToggleButtonGroup
      value={value}
      exclusive
      onChange={handleChange}
      size="small"
      sx={{ flexWrap: "wrap", gap: 0.5 }}
    >
      {filters.map((type) => (
        <ToggleButton key={type} value={type} sx={{ textTransform: "none", px: 2 }}>
          {type}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
