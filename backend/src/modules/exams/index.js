import authenticate from "../../middlewares/authenticate.js";
import examsRoutes from "../../routes/v1/exams.routes.js";

const examsModule = {
  key: "exams",
  name: "Exams",
  basePath: "/exams",
  router: examsRoutes,
  middlewares: [authenticate],
};

export default examsModule;
