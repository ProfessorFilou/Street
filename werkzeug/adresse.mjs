let h=2166136261;for(const c of process.argv[2].toLowerCase().replace(/^www\./,''))h=Math.imul(h^c.charCodeAt(0),16777619);console.log(h>>>0)
