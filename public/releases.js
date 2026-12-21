window.ARCADE_RELEASES={
2:{name:'Spring release',changes:[
 {app:'crm',ent:'deals',newLabel:'Add deal',note:'Pipeline CRM: rename "+ New deal" to "+ Add deal".'},
 {app:'hr',color:'#5b21b6',note:'People HR: darker purple accent color.'},
 {app:'crm',ent:'contacts',move:['email',1],note:'Pipeline CRM: move the Email column to second place on contacts.'},
 {app:'pm',ent:'tasks',hook:'nav-todo',note:'Task Board: rename the Tasks link id from nav-tasks to nav-todo.'},
 {app:'help',ent:'articles',hideNav:true,note:'Help Desk: remove the Help articles link from the side menu.'}
]},
3:{name:'Summer release',changes:[
 {app:'crm',ent:'deals',newLabel:'Create deal',note:'Pipeline CRM: rename "+ Add deal" to "+ Create deal".'},
 {app:'shop',ent:'orders',colLabel:['total','Order total'],note:'Shop Stand: rename the Total column to Order total.'},
 {app:'books',dropStat:3,note:'Ledger Books: remove the fourth dashboard tile.'},
 {app:'help',ent:'tickets',label:'Requests',note:'Help Desk: rename Tickets to Requests in the menu and page title.'},
 {app:'flow',name:'Flow Studio',note:'Flow Automator: the app is renamed Flow Studio.'}
]}
};
