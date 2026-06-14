import { server, io } from './app.js';
import { generateVehicleGPS } from '../shared/mockData.js';
import { mockRoutes } from '../shared/mockData.js';

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Server ready on port ${PORT}`);
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('subscribe:vehicles', (routeIds: string[]) => {
    console.log('Subscribing to vehicles for routes:', routeIds);
    
    const interval = setInterval(() => {
      const vehicles = routeIds.flatMap(routeId => generateVehicleGPS(routeId));
      socket.emit('vehicles:update', vehicles);
    }, 10000);

    socket.on('unsubscribe:vehicles', () => {
      clearInterval(interval);
    });
  });

  socket.on('subscribe:all-vehicles', () => {
    console.log('Subscribing to all vehicles');
    
    const interval = setInterval(() => {
      const allRouteIds = mockRoutes.map(r => r.id);
      const vehicles = allRouteIds.flatMap(routeId => generateVehicleGPS(routeId));
      socket.emit('vehicles:update', vehicles);
    }, 10000);

    socket.on('unsubscribe:all-vehicles', () => {
      clearInterval(interval);
    });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default server;
