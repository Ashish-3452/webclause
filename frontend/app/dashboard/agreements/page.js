'use client';

import { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { Spinner } from '../../../components/agreements/ui';
import { PortalHeading, EmptyState } from '../../../components/portal/PortalShell';
import { AgreementRow, fetchList } from '../../../components/portal/Rows';
import { AWAITING_CLIENT } from '../../../lib/agreements';

export default function ClientAgreements() {
  const [agreements, setAgreements] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchList(api, '/client/agreements').then((list) => alive && setAgreements(list));
    return () => {
      alive = false;
    };
  }, []);

  if (!agreements) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner /></div>;

  const toSign = agreements.filter((a) => AWAITING_CLIENT.includes(a.status));
  const others = agreements.filter((a) => !AWAITING_CLIENT.includes(a.status));

  return (
    <>
      <PortalHeading title="Agreements" text="The scope, price and milestones we agreed, signed online. Download a copy any time." />
      {agreements.length === 0 ? (
        <EmptyState title="No agreements yet" text="After our consultation you receive a written agreement here to review and sign online." />
      ) : (
        <div className="space-y-10">
          {toSign.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-white">Waiting for your signature</h2>
              <div className="space-y-3">{toSign.map((a) => <AgreementRow key={a._id} agreement={a} />)}</div>
            </section>
          )}
          {others.length > 0 && (
            <section>
              {toSign.length > 0 && <h2 className="mb-4 text-lg font-semibold text-white">Other agreements</h2>}
              <div className="space-y-3">{others.map((a) => <AgreementRow key={a._id} agreement={a} />)}</div>
            </section>
          )}
        </div>
      )}
    </>
  );
}
