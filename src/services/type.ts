interface R<T> {
  code: number;
  msg: string;
  data: T;
}

export type Page<T> = {
  page: number;
  pageSize: number;
  total: number;
  data: T[];
};

export default R;
