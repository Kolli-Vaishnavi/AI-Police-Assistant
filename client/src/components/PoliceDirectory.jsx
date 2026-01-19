import { useState } from "react";
export default function PoliceDirectory() {
  const [search, setSearch] = useState("");
  const stations=[
    {name:"MG Road Police Station",location:"Bangalore",phone:"080-22223333",officer:"Inspector Ravi Kumar"},
    {name:"Koramangala Police Station",location:"Bangalore",phone:"080-25553322",officer:"Inspector Maya Sharma"},
    {name:"Jayanagar Police Station",location:"Bangalore",phone:"080-26643322",officer:"Inspector Pradeep Gowda"},
  ];
  const filtered=stations.filter(s=>JSON.stringify(s).toLowerCase().includes(search.toLowerCase()));
  return (<div className='card mt-6'><h2 className='text-2xl font-bold mb-2'>🚓 Police Station Directory</h2>
    <input className='input-field mb-4' placeholder='Search...' value={search} onChange={e=>setSearch(e.target.value)}/>
    <div className='overflow-x-auto'><table className='w-full border-collapse'><thead><tr className='bg-gray-100 text-left'>
      <th className='px-4 py-3'>Station</th><th className='px-4 py-3'>Location</th>
      <th className='px-4 py-3'>Phone</th><th className='px-4 py-3'>Officer</th></tr></thead>
      <tbody>{filtered.map((s,i)=>(<tr key={i} className='border-t hover:bg-gray-50'>
        <td className='px-4 py-3'>{s.name}</td><td className='px-4 py-3'>{s.location}</td>
        <td className='px-4 py-3'>{s.phone}</td><td className='px-4 py-3'>{s.officer}</td></tr>))}</tbody></table></div></div>);
}