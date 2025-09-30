<%@ Language=VBScript %>
<%
Response.ContentType = "application/json"
Response.Charset = "UTF-8"
Response.AddHeader "Access-Control-Allow-Origin", "*"

' Get parameters
zone = Request.QueryString("zone")
If zone = "" Then zone = "A"

' Date calculation - Get current week (Monday to Friday)
Dim currentDate, dayOfWeek, monday, friday
currentDate = Date()
dayOfWeek = Weekday(currentDate, vbMonday) ' 1=Monday, 2=Tuesday, etc.

' Calculate Monday of current week
monday = DateAdd("d", -(dayOfWeek - 1), currentDate)

' Calculate Friday of current week
friday = DateAdd("d", 4, monday)

' Set start and end dates with times (2 AM to 2 AM to match original logic)
startdate = monday & " 2:00:00 AM"
enddate = DateAdd("d", 1, friday) & " 2:00:00 AM"

' Setup connection
strProvider = "Provider=SQLOLEDB;Data Source=100.100.100.243;Initial Catalog=FenetyTW;User ID=vbuser;Password=impimp"
Set objConn = server.createobject("ADODB.Connection")
objconn.CommandTimeout=90
objconn.ConnectionTimeout=60
objConn.Open strProvider

' Build query
sqlweeklySales="select salesman_type, tier, sperson, efname + ' ' + elname as empname, count(*) as cnt, sum(amtg) as total, "
sqlweeklySales=sqlweeklySales & "case when maxteammembers.teamid is null then 0 else maxteammembers.teamid end as team, case when maxteams.description is null then 'noteam' "
sqlweeklySales=sqlweeklySales & "else maxteams.description end as teamname, case when teamtotal is null then 0 else teamtotal end as teamtotal from sales inner join employees "
sqlweeklySales=sqlweeklySales & "on pk_empid=sperson left join maxteammembers on maxteammembers.empid=sperson left join maxteams on pk_teamid=teamid "
sqlweeklySales=sqlweeklySales & "left join campaigns on pk_caid=sales.caid "
sqlweeklySales=sqlweeklySales & "left join (select teamid, sum(amtg) teamtotal from sales inner join maxteammembers on empid=sperson inner join maxteams on pk_teamid=teamid where "
sqlweeklySales=sqlweeklySales & "stime between '" & startdate & "' and '" & enddate & "' group by teamid) tt on tt.teamid=maxteammembers.teamid "
sqlweeklySales=sqlweeklySales & "where stime between '" & startdate & "' and '" & enddate & "' "

select case zone	    
    case "M"
        sqlweeklySales=sqlweeklySales & " and zone='M' "
    case "O"
        sqlweeklySales=sqlweeklySales & " and zone='O' "
    case "W"
        sqlweeklySales=sqlweeklySales & " and zone='W' "
end select

sqlweeklySales=sqlweeklySales & " group by salesman_type, tier, tt.teamtotal, "
sqlweeklySales=sqlweeklySales & "maxteammembers.teamid, maxteams.description, sperson, efname, elname order by salesman_type, tier, tt.teamtotal desc, total desc "

' Execute query
set rsweeklySales=objconn.Execute(sqlweeklySales)

' Execute separate queries for business/residential totals based on sales.ctype
sqlBusiness = "select count(*) as cnt, sum(amtg) as total from sales "
sqlBusiness = sqlBusiness & "inner join campaigns on pk_caid = sales.caid "
sqlBusiness = sqlBusiness & "where stime between '" & startdate & "' and '" & enddate & "' "
sqlBusiness = sqlBusiness & "and sales.ctype = 'B' "

select case zone	    
    case "M"
        sqlBusiness = sqlBusiness & " and zone='M' "
    case "O"
        sqlBusiness = sqlBusiness & " and zone='O' "
    case "W"
        sqlBusiness = sqlBusiness & " and zone='W' "
end select

set rsBusiness = objconn.Execute(sqlBusiness)

sqlResidential = "select count(*) as cnt, sum(amtg) as total from sales "
sqlResidential = sqlResidential & "inner join campaigns on pk_caid = sales.caid "
sqlResidential = sqlResidential & "where stime between '" & startdate & "' and '" & enddate & "' "
sqlResidential = sqlResidential & "and sales.ctype = 'R' "

select case zone	    
    case "M"
        sqlResidential = sqlResidential & " and zone='M' "
    case "O"
        sqlResidential = sqlResidential & " and zone='O' "
    case "W"
        sqlResidential = sqlResidential & " and zone='W' "
end select

set rsResidential = objconn.Execute(sqlResidential)

' Initialize totals
Dim businessCount, businessTotal, residentialCount, residentialTotal
businessCount = 0
businessTotal = 0
residentialCount = 0
residentialTotal = 0

' Get values from business query
If Not rsBusiness.EOF Then
    If Not IsNull(rsBusiness("cnt")) Then businessCount = CLng(rsBusiness("cnt"))
    If Not IsNull(rsBusiness("total")) Then businessTotal = CDbl(rsBusiness("total"))
End If

' Get values from residential query
If Not rsResidential.EOF Then
    If Not IsNull(rsResidential("cnt")) Then residentialCount = CLng(rsResidential("cnt"))
    If Not IsNull(rsResidential("total")) Then residentialTotal = CDbl(rsResidential("total"))
End If

' Start JSON output
Response.Write "{"

' Zone
select case zone
    case "A"
        Response.Write """zone"":""ALL"","
    case "M"
        Response.Write """zone"":""ATLANTIC"","
    case "O"
        Response.Write """zone"":""ONTARIO"","
    case "W"
        Response.Write """zone"":""WESTERN"","
    case else
        Response.Write """zone"":""ALL"","
end select

' Date - just show the Friday date to match original
Response.Write """date"":""" & FormatDateTime(friday, 2) & ""","

' Data array
Response.Write """data"":["

' Process records
Dim first, count, cnttot, totaltot
first = True
count = 0
cnttot = 0
totaltot = 0

If Not rsweeklySales.EOF Then
    Do While Not rsweeklySales.EOF
        If Not first Then Response.Write ","
        first = False
        count = count + 1
        
        Response.Write "{"
        Response.Write """rank"":" & count & ","
        Response.Write """tier"":" & rsweeklySales("tier") & ","
        Response.Write """empId"":""" & rsweeklySales("sperson") & ""","
        Response.Write """name"":""" & Replace(rsweeklySales("empname"), """", "\""") & ""","
        Response.Write """team"":""" & Replace(rsweeklySales("teamname"), """", "\""") & ""","
        Response.Write """salesmanType"":""" & rsweeklySales("salesman_type") & ""","
        Response.Write """count"":" & rsweeklySales("cnt") & ","
        Response.Write """total"":" & Round(CDbl(rsweeklySales("total")), 2)
        Response.Write "}"
        
        ' Calculate totals
        cnttot = cnttot + CLng(rsweeklySales("cnt"))
        totaltot = totaltot + CDbl(rsweeklySales("total"))
        
        rsweeklySales.MoveNext
    Loop
End If

Response.Write "],"

' Grand total
Response.Write """grandTotal"":{"
Response.Write """count"":" & cnttot & ","
Response.Write """total"":" & Round(totaltot, 2)
Response.Write "},"

' Business total from sales.ctype query
Response.Write """businessTotal"":{"
Response.Write """count"":" & businessCount & ","
Response.Write """total"":" & Round(businessTotal, 2)
Response.Write "},"

' Residential total from sales.ctype query
Response.Write """residentialTotal"":{"
Response.Write """count"":" & residentialCount & ","
Response.Write """total"":" & Round(residentialTotal, 2)
Response.Write "}}"

rsweeklySales.Close
rsBusiness.Close
rsResidential.Close
objConn.Close
%>