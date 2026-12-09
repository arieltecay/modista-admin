export interface StatusOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export interface StatusFilterProps<T extends string> {
  options: StatusOption<T>[];
  active: T;
  onChange: (id: T) => void;
  label: string;
}
