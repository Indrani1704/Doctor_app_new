exports.allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.isAuthenticated()) {
      req.flash("error", "Please login to continue");
      return res.redirect("/auth/login");
    }
    if (!roles.includes(req.user.role)) {
      req.flash("error", "You are not authorized to access this resource");
      return res.redirect("/");
    }
    next();
  };
};
