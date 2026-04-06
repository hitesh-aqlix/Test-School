import authenticate from "../../middlewares/authenticate.js";
import timetableRoutes from "../../routes/v1/timetable.routes.js";

const timetableModule = {
  key: "timetable",
  name: "Timetable",
  basePath: "/timetable",
  router: timetableRoutes,
  middlewares: [authenticate],
};

export default timetableModule;
