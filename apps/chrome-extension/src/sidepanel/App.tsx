import { useState, useEffect } from 'react';
import ToolTabs from '../components/ToolTabs';
import JsonFormatter from '../components/tools/JsonFormatter';
import Base64Tool from '../components/tools/Base64Tool';
import UrlEncoder from '../components/tools/UrlEncoder';
import JwtDecoder from '../components/tools/JwtDecoder';
import UuidGenerator from '../components/tools/UuidGenerator';
import HashGenerator from '../components/tools/HashGenerator';
import TimestampTool from '../components/tools/TimestampTool';
import CaseConverter from '../components/tools/CaseConverter';
import ColorConverter from '../components/tools/ColorConverter';
import LoremIpsum from '../components/tools/LoremIpsum';
import RegexTester from '../components/tools/RegexTester';
import PasswordGenerator from '../components/tools/PasswordGenerator';
import WordCounter from '../components/tools/WordCounter';
import SlugGenerator from '../components/tools/SlugGenerator';
import HtmlEncoder from '../components/tools/HtmlEncoder';
import { EXTERNAL_TOOLS } from '../externalTools';
import {
    ExternalLinkIcon, CoffeeIcon, SearchIcon
} from '../components/icons';

type Tool = string;

const TOOLS: { id: Tool; label: string; iconName: string; isExternal?: boolean; externalUrl?: string }[] = [
    { id: 'json', label: 'JSON', iconName: 'FileJson' },
    { id: 'base64', label: 'Base64', iconName: 'FileCode2' },
    { id: 'url', label: 'URL', iconName: 'Globe' },
    { id: 'jwt', label: 'JWT', iconName: 'Shield' },
    { id: 'password', label: 'Password', iconName: 'Lock' },
    { id: 'uuid', label: 'UUID', iconName: 'Fingerprint' },
    { id: 'hash', label: 'Hash', iconName: 'Hash' },
    { id: 'timestamp', label: 'Time', iconName: 'Clock' },
    { id: 'case', label: 'Case', iconName: 'CaseLower' },
    { id: 'color', label: 'Color', iconName: 'Pipette' },
    { id: 'lorem', label: 'Lorem', iconName: 'AlignLeft' },
    { id: 'regex', label: 'Regex', iconName: 'ScanSearch' },
    { id: 'word', label: 'Words', iconName: 'TextCursorInput' },
    { id: 'slug', label: 'Slug', iconName: 'Unlink' },
    { id: 'html', label: 'HTML', iconName: 'Code' },
];

const ALL_TOOLS = [
    ...TOOLS,
    ...EXTERNAL_TOOLS
];

export default function App() {
    const [activeTool, setActiveTool] = useState<Tool>('json');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        chrome.storage.local.get(['lastTool'], (result) => {
            if (result.lastTool && ALL_TOOLS.some(t => t.id === result.lastTool && !t.isExternal)) {
                setActiveTool(result.lastTool as Tool);
            }
        });
    }, []);

    const handleToolChange = (tool: Tool) => {
        setActiveTool(tool);
        chrome.storage.local.set({ lastTool: tool });
    };

    const renderTool = () => {
        switch (activeTool) {
            case 'json': return <JsonFormatter />;
            case 'base64': return <Base64Tool />;
            case 'url': return <UrlEncoder />;
            case 'jwt': return <JwtDecoder />;
            case 'password': return <PasswordGenerator />;
            case 'uuid': return <UuidGenerator />;
            case 'hash': return <HashGenerator />;
            case 'timestamp': return <TimestampTool />;
            case 'case': return <CaseConverter />;
            case 'color': return <ColorConverter />;
            case 'lorem': return <LoremIpsum />;
            case 'regex': return <RegexTester />;
            case 'word': return <WordCounter />;
            case 'slug': return <SlugGenerator />;
            case 'html': return <HtmlEncoder />;
            default: return <JsonFormatter />;
        }
    };

    const filteredTools = ALL_TOOLS.filter(tool =>
        tool.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.id.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="app">
            <header className="header">
                <div className="logo">
                    <img src="/logo.webp" alt="DailyDevTools" className="logo-img" />
                    <span className="logo-text">DailyDevTools</span>
                </div>
            </header>

            <div className="search-container">
                <SearchIcon />
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search tools..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {filteredTools.length > 0 ? (
                <>
                    <ToolTabs tools={filteredTools} activeTool={activeTool} onChange={handleToolChange} />
                    <main className="main">{renderTool()}</main>
                </>
            ) : (
                <div className="no-results">
                    <div className="no-results-icon">
                        <SearchIcon size={32} />
                    </div>
                    <p className="no-results-text">No tools found matching &quot;{searchQuery}&quot;</p>
                    <button className="clear-search-btn" onClick={() => setSearchQuery('')}>
                        Clear search
                    </button>
                </div>
            )}

            <footer className="footer">
                <a href="https://www.dailydev.tools" target="_blank" rel="noopener noreferrer" className="footer-link">
                    <ExternalLinkIcon /> DailyDev.Tools
                </a>
                <a href="https://buymeacoffee.com/sohanpaliyal" target="_blank" rel="noopener noreferrer" className="coffee-link" title="Buy me a coffee">
                    <CoffeeIcon />
                </a>
            </footer>

            <style>{`
                .app { display: flex; flex-direction: column; min-height: 100vh; }
                .header { padding: 12px 16px; border-bottom: 1px solid var(--border-color); background: linear-gradient(180deg, var(--bg-secondary) 0%, var(--bg-primary) 100%); }
                .logo { display: flex; align-items: center; gap: 8px; }
                .logo-img { width: 32px; height: 32px; border-radius: 6px; }
                .logo-text { font-weight: 600; font-size: 14px; background: linear-gradient(135deg, var(--text-primary) 0%, var(--accent) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
                .search-container { padding: 8px 16px; display: flex; align-items: center; gap: 8px; background: var(--bg-primary); border-bottom: 1px solid var(--border-color); color: var(--text-muted); }
                .search-input { width: 100%; background: transparent; border: none; font-size: 13px; color: var(--text-primary); outline: none; }
                .search-input::placeholder { color: var(--text-muted); }
                .main { flex: 1; padding: 16px; overflow-y: auto; }
                .footer { padding: 12px 16px; border-top: 1px solid var(--border-color); background: var(--bg-secondary); display: flex; justify-content: center; align-items: center; gap: 16px; }
                .footer-link { display: inline-flex; align-items: center; gap: 6px; color: var(--accent); text-decoration: none; font-size: 12px; font-weight: 500; transition: all 0.2s; }
                .footer-link:hover { color: var(--accent-hover); }
                .coffee-link { color: var(--text-muted); transition: all 0.2s; display: flex; align-items: center; }
                .coffee-link:hover { color: #FFDD00; }
                .no-results { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px 20px; color: var(--text-muted); text-align: center; }
                .no-results-icon { margin-bottom: 16px; opacity: 0.5; }
                .no-results-text { font-size: 14px; margin-bottom: 20px; }
                .clear-search-btn { background: var(--accent); color: white; border: none; padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s; }
                .clear-search-btn:hover { background: var(--accent-hover); transform: translateY(-1px); }
            `}</style>
        </div>
    );
}
