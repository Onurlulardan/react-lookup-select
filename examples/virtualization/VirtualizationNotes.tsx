export function VirtualizationNotes() {
  return (
    <>
      {/* Performance Comparison */}
      <section style={{ marginBottom: '40px' }}>
        <h2>Performance Comparison</h2>
        <div
          style={{
            background: '#f8f9fa',
            padding: '20px',
            borderRadius: '8px',
          }}
        >
          <h3>Without Virtualization (10,000 items)</h3>
          <ul>
            <li>DOM Elements: 10,000 rows</li>
            <li>Initial Render: ~2000ms</li>
            <li>Memory Usage: ~200MB</li>
            <li>Scroll Performance: Laggy</li>
          </ul>

          <h3>With Virtualization (10,000 items)</h3>
          <ul>
            <li>DOM Elements: ~20 visible rows</li>
            <li>Initial Render: ~50ms</li>
            <li>Memory Usage: ~15MB</li>
            <li>Scroll Performance: Smooth 60fps</li>
          </ul>

          <h3>Hybrid Mode (Server + Virtual)</h3>
          <ul>
            <li>Network Requests: Optimized chunks</li>
            <li>Client Memory: Controlled</li>
            <li>User Experience: Best</li>
            <li>Scalability: Unlimited</li>
          </ul>
        </div>
      </section>

      {/* Configuration Tips */}
      <section>
        <h2>Configuration Tips</h2>
        <div
          style={{
            background: '#e3f2fd',
            padding: '20px',
            borderRadius: '8px',
          }}
        >
          <h3>When to use Virtualization:</h3>
          <ul>
            <li>
              <strong>100+ items:</strong> Enable auto virtualization
            </li>
            <li>
              <strong>1,000+ items:</strong> Use client virtualization
            </li>
            <li>
              <strong>10,000+ items:</strong> Consider hybrid mode
            </li>
            <li>
              <strong>100,000+ items:</strong> Use server pagination only
            </li>
          </ul>

          <h3>Optimization Settings:</h3>
          <ul>
            <li>
              <strong>virtualRowHeight:</strong> Match your actual row height
            </li>
            <li>
              <strong>virtualOverscan:</strong> 5-10 for smooth scrolling
            </li>
            <li>
              <strong>virtualContainerHeight:</strong> Based on modal size
            </li>
            <li>
              <strong>virtualThreshold:</strong> 100 is optimal for most cases
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
