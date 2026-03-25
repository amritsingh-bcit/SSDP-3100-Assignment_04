function buildProjectFilter(params = {}) {
  const filter = {};

  if (params.q) {
    const regex = new RegExp(params.q, "i");
    filter.$or = [{ title: regex }, { description: regex }, { tagline: regex }];
  }

  if (params.tag) {
    filter["tags.name"] = new RegExp(`^${params.tag}$`, "i");
  }

  if (params.categoryId) {
    filter.categoryId = params.categoryId;
  }

  return filter;
}

module.exports = { buildProjectFilter };
