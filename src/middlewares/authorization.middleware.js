const isAuthorized = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role))
      return next(
        new Error("you are not authorized to take this action", { cause: 403 }),
      );
    return next();
  };
};

export default isAuthorized;
