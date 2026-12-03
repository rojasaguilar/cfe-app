export const validate = (schema) => {
  return (req, res, next) => {
    console.log("data received", req.body);
    const resultData = schema.safeParse(req.body);

    if (!resultData.success) return next(resultData.error);

    req.body = resultData.data;

    next();
  };
};
