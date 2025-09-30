<%
	strProvider = "Provider=SQLOLEDB;Data Source=dbsrv1;Initial Catalog=FenetyTW;User ID=vbuser;Password=impimp"
	Set objConn = server.createobject("ADODB.Connection")
	objconn.CommandTimeout=90
	objconn.ConnectionTimeout=60
	objConn.Open strProvider
%>