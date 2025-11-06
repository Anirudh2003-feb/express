const Url = require('../models/Url');

function ensureAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

exports.listUrls = [
  ensureAuth,
  async (req, res) => {
    const perPage = 10;
    const page = parseInt(req.query.page) || 1;
    const q = req.query.q || '';

    const query = {
      user: req.session.user._id,
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { originalUrl: { $regex: q, $options: 'i' } },
        { shortCode: { $regex: q, $options: 'i' } }
      ]
    };

    const total = await Url.countDocuments(query);
    const urls = await Url.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    res.render('urls', {
      urls,
      page,
      totalPages: Math.ceil(total / perPage),
      q,
      baseUrl: req.protocol + '://' + req.get('host'),
      user: req.session.user
    });
  }
];

exports.showAddForm = [ensureAuth, (req, res) => {
  res.render('add-url', { error: null, values: {} });
}];

exports.createUrl = [
  ensureAuth,
  async (req, res) => {
    const { title, originalUrl } = req.body;
    const count = await Url.countDocuments({ user: req.session.user._id });
    if (count >= 5) {
      return res.render('add-url', {
        error: 'You can only create up to 5 URLs',
        values: req.body
      });
    }

    try {
      const url = new Url({ user: req.session.user._id, title, originalUrl });
      await url.save();
      res.redirect('/urls');
    } catch (err) {
      res.render('add-url', { error: err.message, values: req.body });
    }
  }
];

exports.showEditForm = [
  ensureAuth,
  async (req, res) => {
    const url = await Url.findOne({ _id: req.params.id, user: req.session.user._id });
    if (!url) return res.redirect('/urls');
    res.render('edit-url', { url, error: null });
  }
];

exports.updateUrl = [
  ensureAuth,
  async (req, res) => {
    try {
      await Url.findOneAndUpdate(
        { _id: req.params.id, user: req.session.user._id },
        { title: req.body.title, originalUrl: req.body.originalUrl }
      );
      res.redirect('/urls');
    } catch (err) {
      const url = await Url.findById(req.params.id);
      res.render('edit-url', { url, error: err.message });
    }
  }
];

exports.deleteUrl = [
  ensureAuth,
  async (req, res) => {
    await Url.findOneAndDelete({ _id: req.params.id, user: req.session.user._id });
    res.redirect('/urls');
  }
];

exports.redirectShort = async (req, res) => {
  const url = await Url.findOne({ shortCode: req.params.code });
  if (!url) return res.status(404).send('Not found');
  res.redirect(url.originalUrl);
};
