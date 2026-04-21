const invalidApi = (req, res, next) => {
  next(new Error("In-valid API", { cause: 400 }));
};

export default invalidApi;
