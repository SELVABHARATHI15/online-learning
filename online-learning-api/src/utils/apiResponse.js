/**
 * Sends a consistent success JSON response shape across all endpoints.
 */
const sendResponse = (res, statusCode, message, data = null, meta = null) => {
  const body = { success: true, message };
  if (data !== null) body.data = data;
  if (meta !== null) body.meta = meta;
  return res.status(statusCode).json(body);
};

/**
 * Parses page/limit query params into safe, bounded numeric values and
 * returns Mongoose-friendly skip/limit plus a meta object for the response.
 */
const getPagination = (query) => {
  const defaultLimit = parseInt(process.env.DEFAULT_PAGE_LIMIT, 10) || 10;
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);

  if (!Number.isInteger(page) || page < 1) page = 1;
  if (!Number.isInteger(limit) || limit < 1) limit = defaultLimit;
  if (limit > 100) limit = 100; // hard ceiling to protect the server

  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const buildPaginationMeta = ({ page, limit, total }) => ({
  page,
  limit,
  totalItems: total,
  totalPages: Math.ceil(total / limit) || 1,
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

module.exports = { sendResponse, getPagination, buildPaginationMeta };
