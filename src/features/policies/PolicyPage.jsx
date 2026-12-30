import SEO from "../../components/SEO";
import "./PolicyPage.css";

function PolicyPage({ policy }) {
    const { title, summary, path, sections } = policy;

    return (
        <main className="policy-page">
            <SEO title={title} description={summary} path={path} />
            <header>
                <h1>{title}</h1>
                <p>{summary}</p>
            </header>
            {sections.map(({ heading, text }) => (
                <section key={heading}>
                    <h2>{heading}</h2>
                    <p>{text}</p>
                </section>
            ))}
            <a className="text-action" href="#customer-support">Contact customer support</a>
        </main>
    );
}

export default PolicyPage;
