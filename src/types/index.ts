export interface Dataset {
  id: string;
  name: string;
  file_size: number;
  row_count: number;
  column_count: number;
  columns_metadata: ColumnMetadata[];
  uploaded_at: string;
  user_id: string;
}

export interface ColumnMetadata {
  name: string;
  type: string;
  sample_values: (string | number)[];
}

export interface Pattern {
  id: string;
  dataset_id: string;
  pattern_type: string;
  confidence_score: number;
  variables: string[];
  statistical_data: Record<string, any>;
  insight: string;
  discovered_at: string;
}

export interface DatasetRow {
  id: string;
  dataset_id: string;
  row_data: Record<string, any>;
  row_index: number;
}
