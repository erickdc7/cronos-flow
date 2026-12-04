import LegalPage, { Section, List, ExternalLink, InternalLink, CONTACT_URL, REPO_URL } from '../components/legal/LegalPage'

const Terms = () => (
    <LegalPage
        title="Términos y condiciones"
        intro="Estas son las reglas para usar Cronos Flow. Son cortas: es un proyecto personal y gratuito, abierto a quien quiera usarlo."
        otherLink={{ to: '/privacidad', label: 'Política de privacidad' }}
    >
        <Section title="1. Qué es Cronos Flow">
            <p>
                Cronos Flow es una app gratuita para registrar tus rutinas diarias y ver tu constancia. Es un proyecto personal
                que forma parte de un portafolio, y su código es abierto bajo licencia MIT
                (<ExternalLink href={REPO_URL}>ver en GitHub</ExternalLink>).
            </p>
        </Section>

        <Section title="2. Aceptación">
            <p>
                Al crear una cuenta o usar la app como invitado aceptas estos términos y la{' '}
                <InternalLink to="/privacidad">Política de privacidad</InternalLink>. Si no estás de acuerdo, no uses la app.
            </p>
        </Section>

        <Section title="3. Tu cuenta">
            <List>
                <li>Usa un email que sea tuyo y cuida tu contraseña: eres responsable de lo que se haga con tu cuenta.</li>
                <li>Cada cuenta es personal.</li>
                <li>Las cuentas de invitado son para probar la app: se borran, con todos sus datos, al cerrar sesión.</li>
            </List>
        </Section>

        <Section title="4. Uso aceptable">
            <p>No está permitido:</p>
            <List>
                <li>Intentar acceder a cuentas o datos de otras personas.</li>
                <li>Sobrecargar el servicio, automatizar peticiones de forma abusiva o intentar saltarse sus límites de seguridad.</li>
                <li>Usar la app para guardar o difundir contenido ilegal.</li>
            </List>
        </Section>

        <Section title="5. Tu contenido">
            <p>Lo que escribes en la app (actividades, notas, registros) es tuyo. Solo se usa para mostrártelo a ti y nunca se publica.</p>
        </Section>

        <Section title="6. Sin garantías">
            <p>
                La app se ofrece “tal cual”, sin garantías. Al ser un proyecto personal puede tener errores, interrupciones o perder
                datos. Si algo te importa, descarga una copia de tus datos de vez en cuando desde Configuración.
            </p>
        </Section>

        <Section title="7. Responsabilidad">
            <p>En la medida en que la ley lo permita, Cronos Flow no se hace responsable de daños o pérdidas derivados del uso de la app o de no poder usarla.</p>
        </Section>

        <Section title="8. Cambios y fin del servicio">
            <List>
                <li>La app puede cambiar, pausarse o dejar de existir. Si se cierra, se intentará avisar con tiempo para que puedas descargar tus datos.</li>
                <li>Estos términos pueden actualizarse; la fecha de arriba indica la última versión.</li>
            </List>
        </Section>

        <Section title="9. Cierre de cuentas">
            <p>Puedes eliminar tu cuenta cuando quieras desde Configuración. Las cuentas que incumplan estos términos pueden ser suspendidas o eliminadas.</p>
        </Section>

        <Section title="10. Ley aplicable y contacto">
            <p>
                Estos términos se rigen por las leyes del Perú. Para cualquier duda, escribe a través de{' '}
                <ExternalLink href={CONTACT_URL}>github.com/erickdc7</ExternalLink>.
            </p>
        </Section>
    </LegalPage>
)

export default Terms
