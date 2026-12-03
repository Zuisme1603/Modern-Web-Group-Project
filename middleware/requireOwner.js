function requireOwner(req, res, next){
    const ownerId = req.movie.owner?._id?.toString(); 

    if (ownerId !== req.session.userId) {
    // 403 Forbidden: logged in, but NOT allowed to do this.
    return res
      .status(403)
      .render('error', { message: 'You can only edit or delete your own movies.' });
    }
  next(); // is the owner: continue
}

module.exports = requireOwner; 