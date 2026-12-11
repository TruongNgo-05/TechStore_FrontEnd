import React from 'react';
import { Link } from 'react-router-dom';
import { useCompare } from '../../contexts/CompareContext';
import { mockHandlers } from '../../mocks/handlers';
import { formatCurrency } from '../../utils/formatters';
import { Modal } from '../feedback/Modal';
import { SmartImage } from './SmartImage';

export function CompareModal() {
  const { compareIds, isModalOpen, closeCompareModal } = useCompare();

  if (!isModalOpen) return null;

  const products = compareIds
    .map((id) => mockHandlers.getProductByIdOrSlug(id))
    .filter(Boolean);

  const allSpecKeys = Array.from(
    new Set(products.flatMap((p) => Object.keys(p.specs || {})))
  );

  return (
    <Modal open={isModalOpen} onClose={closeCompareModal} title="So sánh thông số kỹ thuật" size="lg">
      {products.length < 2 ? (
        <p className="text-secondary">Vui lòng chọn ít nhất 2 sản phẩm để so sánh.</p>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ minWidth: 140 }}>Tiêu chí</th>
                {products.map((p) => (
                  <th key={p.id} style={{ minWidth: 210, textTransform: 'none' }}>
                    <div className="flex-col gap-2">
                      <SmartImage
                        src={p.images?.[0]}
                        alt={p.name}
                        style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 8 }}
                      />
                      <Link
                        to={`/products/${p.slug}`}
                        onClick={closeCompareModal}
                        style={{ color: 'var(--color-text-primary)', fontSize: 'var(--text-sm)' }}
                      >
                        {p.name}
                      </Link>
                      <span className="mono text-accent" style={{ fontSize: 'var(--text-base)' }}>
                        {formatCurrency(p.price)}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ fontWeight: 600 }}>Thương hiệu</td>
                {products.map((p) => (
                  <td key={p.id}>{p.brand}</td>
                ))}
              </tr>
              <tr>
                <td style={{ fontWeight: 600 }}>Đánh giá</td>
                {products.map((p) => (
                  <td key={p.id}>
                    ★ {p.rating} ({p.reviewCount} đánh giá)
                  </td>
                ))}
              </tr>
              {allSpecKeys.map((specKey) => (
                <tr key={specKey}>
                  <td style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>{specKey}</td>
                  {products.map((p) => (
                    <td key={p.id}>{p.specs?.[specKey] || '—'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}
