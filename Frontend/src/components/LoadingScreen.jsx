/**
 * Full-page loading state. Pass `steps` to show a cycling progress list
 * for longer AI operations (progressive-loading).
 */
const LoadingScreen = ({ title = 'Loading…', message, steps }) => {
    return (
        <main className='loading-screen' role='status' aria-live='polite' aria-busy='true'>
            <div className='loading-screen__inner'>
                <div className='loading-screen__orb' aria-hidden='true'>I</div>
                <div>
                    <h1>{title}</h1>
                    {message && <p>{message}</p>}
                </div>
                {steps && (
                    <ol className='loading-screen__steps'>
                        {steps.map(step => <li key={step}>{step}</li>)}
                    </ol>
                )}
            </div>
        </main>
    )
}

export default LoadingScreen
