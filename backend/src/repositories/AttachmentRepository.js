const BaseRepository = require('./BaseRepository');
const Attachment = require('../models/Attachment');

class AttachmentRepository extends BaseRepository {
  constructor() {
    super(Attachment);
  }
}

module.exports = new AttachmentRepository();
