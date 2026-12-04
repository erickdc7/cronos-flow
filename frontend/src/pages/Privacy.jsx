import LegalPage, { Section, List, ExternalLink, CONTACT_URL } from '../components/legal/LegalPage'

const Privacy = () => (
    <LegalPage
        title="Política de privacidad"
        intro="Cronos Flow es un proyecto personal y gratuito. Esta página explica, en palabras sencillas, qué datos guarda la app, para qué y qué puedes hacer con ellos."
        otherLink={{ to: '/terminos', label: 'Términos y condiciones' }}
    >
        <Section title="1. Quién es el responsable">
            <p>
                El responsable de tus datos es <strong className="text-[var(--color-text-secondary)] font-medium">Cronos Flow</strong>,
                un proyecto personal de portafolio. Para cualquier consulta sobre tus datos puedes escribir a través de{' '}
                <ExternalLink href={CONTACT_URL}>github.com/erickdc7</ExternalLink>.
            </p>
        </Section>

        <Section title="2. Qué datos guardamos">
            <List>
                <li><strong className="text-[var(--color-text-secondary)] font-medium">Tu cuenta:</strong> tu email y tu contraseña. La contraseña no se guarda tal cual: nuestro proveedor de autenticación guarda una versión protegida (un hash) que no permite recuperarla. Si entras como invitado, no se guarda ningún email.</li>
                <li><strong className="text-[var(--color-text-secondary)] font-medium">Lo que creas en la app:</strong> tus actividades y su frecuencia, lo que marcas cada día, tus notas y las actividades “solo para hoy”.</li>
                <li><strong className="text-[var(--color-text-secondary)] font-medium">Tus preferencias:</strong> el gato que eliges como foto de perfil.</li>
                <li><strong className="text-[var(--color-text-secondary)] font-medium">Datos técnicos:</strong> tu navegador envía tu zona horaria para calcular bien tus días (no se guarda). Los proveedores que alojan la app registran datos como la dirección IP y la fecha de cada acceso, por seguridad y para que el servicio funcione.</li>
            </List>
        </Section>

        <Section title="3. Para qué los usamos">
            <p>Solo para que la app funcione: mostrarte tu día, tu historial, tus rachas y tus estadísticas, y enviarte los emails de tu cuenta (confirmar tu registro o restablecer tu contraseña).</p>
            <p>Los tratamos porque son necesarios para darte el servicio que pides al crear tu cuenta o al probar la app.</p>
            <p>No vendemos tus datos, no mostramos publicidad y no usamos herramientas de analítica ni de rastreo.</p>
        </Section>

        <Section title="4. Con quién se comparten">
            <p>Para funcionar, la app usa estos proveedores, que guardan o procesan tus datos en nuestro nombre:</p>
            <List>
                <li><strong className="text-[var(--color-text-secondary)] font-medium">Supabase:</strong> base de datos, inicio de sesión y envío de los emails de la cuenta.</li>
                <li><strong className="text-[var(--color-text-secondary)] font-medium">Render:</strong> el servidor de la app.</li>
                <li><strong className="text-[var(--color-text-secondary)] font-medium">Vercel:</strong> el alojamiento de la página web.</li>
            </List>
            <p>Sus servidores pueden estar fuera de tu país, por lo que tus datos pueden transferirse al extranjero. No compartimos tus datos con nadie más, salvo que una ley o una autoridad nos obligue.</p>
        </Section>

        <Section title="5. Lo que se guarda en tu navegador">
            <p>La app guarda en el almacenamiento de tu navegador tu sesión (para que no tengas que iniciar sesión cada vez) y una marca para no repetir la celebración del día completado. No usamos cookies de publicidad ni de seguimiento.</p>
        </Section>

        <Section title="6. Cuánto tiempo los guardamos">
            <List>
                <li>Mientras tengas tu cuenta. Si la eliminas desde Configuración, tu cuenta y todos tus datos se borran en ese momento. Las copias de seguridad de los proveedores pueden tardar un tiempo en renovarse.</li>
                <li>Las cuentas de invitado se borran, con todos sus datos, al cerrar sesión. Si cierras el navegador sin cerrar sesión, la cuenta sigue guardada en ese navegador hasta que vuelvas y cierres sesión o la elimines desde Configuración.</li>
            </List>
        </Section>

        <Section title="7. Tus derechos">
            <p>Puedes acceder a tus datos, corregirlos, pedir que se borren u oponerte a su uso (derechos ARCO, según la Ley N.º 29733 de Protección de Datos Personales del Perú). La mayoría puedes ejercerlos tú mismo desde la app:</p>
            <List>
                <li><strong className="text-[var(--color-text-secondary)] font-medium">Ver y corregir:</strong> en Actividades e Historial.</li>
                <li><strong className="text-[var(--color-text-secondary)] font-medium">Descargar una copia:</strong> en Configuración, “Descargar mis datos”.</li>
                <li><strong className="text-[var(--color-text-secondary)] font-medium">Borrar todo:</strong> en Configuración, “Eliminar mi cuenta”.</li>
            </List>
            <p>
                Para cualquier otra solicitud, escribe a través de <ExternalLink href={CONTACT_URL}>github.com/erickdc7</ExternalLink>;
                te responderemos dentro de los plazos que fija la ley.
                Si crees que no se respetaron tus derechos, puedes presentar un reclamo ante la Autoridad Nacional de Protección de Datos Personales del Perú.
            </p>
        </Section>

        <Section title="8. Seguridad">
            <p>Las conexiones van cifradas (HTTPS) y la app solo te deja ver y cambiar tus propios datos, comprobando siempre quién eres.</p>
            <p>Como responsable de la app, tengo acceso técnico a la base de datos para mantenerla. No reviso tu contenido salvo que haga falta para resolver un problema que me reportes o lo exija la ley.</p>
            <p>Aun así, ningún sistema es totalmente seguro: usa una contraseña que no repitas en otros sitios.</p>
        </Section>

        <Section title="9. Menores de edad">
            <p>La app está pensada para mayores de 14 años. Si tienes menos, úsala con el permiso de tu madre, padre o tutor.</p>
        </Section>

        <Section title="10. Cambios en esta política">
            <p>Si cambiamos esta política, actualizaremos la fecha de arriba. Si el cambio es importante, lo avisaremos dentro de la app.</p>
        </Section>
    </LegalPage>
)

export default Privacy
