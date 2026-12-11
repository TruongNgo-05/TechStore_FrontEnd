import React, { useEffect, useState } from 'react';
import { MessageSquareReply, Trash2 } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { Modal } from '../../../components/feedback/Modal';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { reviewService } from '../../../services/reviewService';
import { formatDate } from '../../../utils/formatters';

export function AdminReviewsPage() {
  useDocumentTitle('Quản lý Đánh giá khách hàng');
  const toast = useToast();
  const { isAdmin } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState('');

  const loadReviews = async () => {
    setLoading(true);
    try {
      const list = await reviewService.list();
      setReviews(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyTarget) return;
    await reviewService.reply(replyTarget.id, replyText);
    toast.success('Đã gửi phản hồi chăm sóc khách hàng.');
    setReplyTarget(null);
    loadReviews();
  };

  const handleDelete = async (id) => {
    await reviewService.remove(id);
    toast.info('Đã gỡ bỏ đánh giá.');
    loadReviews();
  };

  return (
    <div className="flex-col gap-5">
      <div>
        <h1 className="section-title">Đánh giá & Phản hồi khách hàng</h1>
        <p className="section-subtitle">Theo dõi mức độ hài lòng sản phẩm và phản hồi trực tiếp tới người mua</p>
      </div>

      {loading ? (
        <p className="text-secondary">Đang tải danh sách đánh giá...</p>
      ) : (
        <div className="flex-col gap-4">
          {reviews.map((rev) => (
            <Card key={rev.id} className="flex-col gap-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <strong>{rev.userName}</strong>
                  <Badge variant="primary">{rev.productName}</Badge>
                  {rev.verifiedPurchase && <Badge variant="success">Đã mua hàng</Badge>}
                </div>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                  {formatDate(rev.createdAt)}
                </span>
              </div>

              <div style={{ color: '#fbbf24', fontSize: 'var(--text-sm)' }}>
                {'★'.repeat(rev.rating)}
                {'☆'.repeat(5 - rev.rating)}
              </div>

              {rev.title && <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{rev.title}</div>}
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{rev.comment}</p>

              {rev.reply && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-surface-subtle)',
                    borderLeft: '3px solid var(--color-accent)',
                    fontSize: 'var(--text-xs)',
                  }}
                >
                  <strong className="text-accent">Phản hồi NEXCORE:</strong> {rev.reply}
                </div>
              )}

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setReplyTarget(rev);
                    setReplyText(rev.reply || '');
                  }}
                  leftIcon={<MessageSquareReply size={14} />}
                >
                  {rev.reply ? 'Sửa phản hồi' : 'Phản hồi khách'}
                </Button>
                {isAdmin && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(rev.id)}
                    leftIcon={<Trash2 size={14} />}
                  >
                    Xóa
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(replyTarget)}
        onClose={() => setReplyTarget(null)}
        title={`Phản hồi đánh giá của ${replyTarget?.userName || ''}`}
      >
        <form onSubmit={handleSendReply} className="flex-col gap-4">
          <textarea
            className="form-control"
            required
            placeholder="Nhập nội dung phản hồi chuyên nghiệp từ bộ phận CSKH NEXCORE..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setReplyTarget(null)}>
              Hủy
            </Button>
            <Button type="submit" variant="primary">
              Lưu phản hồi
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
