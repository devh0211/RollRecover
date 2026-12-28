import type { Board } from '../../../types/api';
import { request } from '../../../lib/http';

export const resetDemo = () =>
  request<Board>('/api/demo/reset', {
    method: 'POST',
  });