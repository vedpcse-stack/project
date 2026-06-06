class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    return this.model.create(data);
  }

  async find(filter = {}, populate = '', sort = {}) {
    return this.model.find(filter).populate(populate).sort(sort);
  }

  async findWithPagination(filter = {}, populate = '', sort = {}, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const items = await this.model.find(filter).populate(populate).sort(sort).skip(skip).limit(limit);
    const total = await this.model.countDocuments(filter);
    return { items, total, page, pages: Math.ceil(total / limit) };
  }

  async findById(id, populate = '') {
    return this.model.findById(id).populate(populate);
  }

  async findOne(filter = {}, populate = '') {
    return this.model.findOne(filter).populate(populate);
  }

  async update(id, data) {
    return this.model.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id) {
    return this.model.findByIdAndDelete(id);
  }

  async count(filter = {}) {
    return this.model.countDocuments(filter);
  }
}

module.exports = BaseRepository;
