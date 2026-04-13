// Monitor global para detectar cambios en localStorage
if (typeof window !== 'undefined') {
  const originalSetItem = localStorage.setItem;
  
  localStorage.setItem = function(key, value) {
    if (key === 'user') {
      console.log('=== ALERTA CRÍTICA: localStorage.setItem("user") ===');
      console.log('Nuevo valor:', value);
      console.log('Stack trace completo:');
      console.trace();
      
      // Mostrar quién está modificando
      const stack = new Error().stack;
      const lines = stack.split('\n');
      console.log('Llamado desde:', lines[2] || lines[1]);
    }
    return originalSetItem.call(this, key, value);
  };
  
  console.log('✓ Storage monitor activado');
}
