export interface ListPagerProps {
  page: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
}
