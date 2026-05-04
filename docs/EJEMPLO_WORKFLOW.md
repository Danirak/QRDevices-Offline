# Feature de Ejemplo - Workflow

Este archivo es parte de una DEMO del flujo de trabajo con Git.

## ¿Qué hicimos?

1. ✅ Creamos una rama feature: `feature/ejemplo-workflow`
2. ✅ Agregamos este archivo como cambio de ejemplo
3. ✅ Haremos commit y push
4. ✅ Crearemos un Pull Request (opcional - en GitHub)

## Próximos pasos reales

Para tu próxima feature real:

1. **Crear rama desde master actualizado:**
   ```bash
   git checkout master
   git pull origin master
   git checkout -b feature/nombre-de-tu-feature
   ```

2. **Desarrollar tu feature:**
   - Hacer cambios de código
   - Testear localmente
   - Testear APK en dispositivo

3. **Hacer commits:**
   ```bash
   git add .
   git commit -m "feat: Descripción de tu cambio"
   ```

4. **Push de tu rama:**
   ```bash
   git push -u origin feature/nombre-de-tu-feature
   ```

5. **Crear Pull Request en GitHub:**
   - Ve a https://github.com/Danirak/QRDevices-Offline
   - Verás un botón "Compare & pull request"
   - Completa el template
   - Submit el PR

6. **Después del merge:**
   ```bash
   git checkout master
   git pull origin master
   git branch -d feature/nombre-de-tu-feature
   ```

¡Listo!
