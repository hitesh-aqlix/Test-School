import AppBootstrap from "./app/AppBootstrap";
import AppRouter from "./routes/AppRouter";

const App = () => {
  return (
    <AppBootstrap>
      <AppRouter />
    </AppBootstrap>
  );
};

export default App;
