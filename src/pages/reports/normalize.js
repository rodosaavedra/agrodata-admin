
import { first, obj } from '@/lib/apiData';

export function normalizeReport(r, i) {
  const product = obj(r.product);
  const user = obj(r.user);
  const reporter = obj(r.reporter);
  const unit = obj(r.unit);
  const dep = obj(r.department);
  const mun = obj(r.municipality);
  const validations = obj(r.validations);

  return {
    raw: r,
    id: r.id ?? i,
    productId: first(product.id, r.product_id),
    product: first(
      product.name,
      r.product_name,
      r.producto,
      typeof r.product === 'string' ? r.product : undefined
    ),
    unit: first(
      unit.name,
      unit.slug,
      r.unit_name,
      r.unidad,
      typeof r.unit === 'string' ? r.unit : undefined
    ),
    price: first(r.price, r.precio),
    priceNormalized: first(r.price_normalized),
    priceType: first(r.price_type, r.tipo),
    quantity: first(r.quantity, r.cantidad),
    userId: first(user.id, reporter.id, r.user_id),
    userName: first(
      user.name,
      reporter.name,
      r.user_name,
      typeof r.user === 'string' ? r.user : undefined,
      r.usuario
    ),
    userEmail: first(user.email, reporter.email, r.user_email),
    userWhatsapp: first(r.whatsapp, user.whatsapp),
    userVerification: first(
      user.verification_status,
      reporter.is_verified
    ),
    departmentId: first(dep.id, r.department_id),
    department: first(
      dep.name,
      r.department_name,
      typeof r.department === 'string' ? r.department : undefined,
      r.departamento
    ),
    municipalityId: first(mun.id, r.municipality_id),
    municipality: first(
      mun.name,
      r.municipality_text,
      r.municipality_name,
      typeof r.municipality === 'string' ? r.municipality : undefined
    ),
    participant: first(r.participant_type),
    status: first(r.status),
    reason: first(r.status_reason),
    comment: r.comment,
    createdAt: first(r.created_at, r.fecha),
    confirm: first(validations.confirm, r.validations_confirm, 0),
    similar: first(validations.similar, r.validations_similar, 0),
    disagree: first(validations.disagree, r.validations_disagree, 0),
    outlier: Boolean(r.is_outlier),
    verified: Boolean(first(r.is_verified, r.reporter_verified, false)),
    weight: r.weight,
  };
}
