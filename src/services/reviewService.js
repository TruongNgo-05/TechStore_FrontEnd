import { mockHandlers } from '../mocks/handlers';
import { executeService } from './httpClient';

export const reviewService = {
  list(params) {
    return executeService(() => mockHandlers.getReviews(params), 100);
  },
  create(payload) {
    return executeService(() => mockHandlers.addReview(payload), 160);
  },
  reply(reviewId, replyText) {
    return executeService(() => mockHandlers.replyReview(reviewId, replyText), 140);
  },
  remove(reviewId) {
    return executeService(() => mockHandlers.deleteReview(reviewId), 140);
  },
};
