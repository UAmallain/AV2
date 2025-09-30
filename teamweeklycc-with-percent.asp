<%@ Language=VBScript %>
<%Response.Expires=0%>
<HTML>
<HEAD>
<META NAME="GENERATOR" Content="Microsoft Visual Studio 6.0">
</HEAD>
<BODY bgcolor=steelblue>
<%
	if Request.Item("usedate")="" then
		usedate=date
	else
		usedate=Request.Item("usedate")
	end if		
	
	wkday	= datepart("w",usedate)
	select case wkday
		case 1
			startdate=dateadd("d",-6,usedate)
			enddate=usedate
		case 2
			startdate=usedate
			enddate=dateadd("d",6,usedate)			
		case 3
			startdate=dateadd("d",-1,usedate)
			enddate=dateadd("d",5,usedate)
		case 4
			startdate=dateadd("d",-2,usedate)
			enddate=dateadd("d",4,usedate)		
		case 5
			startdate=dateadd("d",-3,usedate)
			enddate=dateadd("d",3,usedate)		
		case 6
			startdate=dateadd("d",-4,usedate)
			enddate=dateadd("d",2,usedate)		
		case 7
			startdate=dateadd("d",-5,usedate)
			enddate=dateadd("d",1,usedate)		
	end select
	
	'	Setup connection to database	
	strProvider = "Provider=SQLOLEDB;Data Source=dbsrv1;Initial Catalog=FenetyTW;User ID=vbuser;Password=impimp"
    Set objConn = server.createobject("ADODB.Connection")
	objconn.CommandTimeout=90
	objconn.ConnectionTimeout=60
	objConn.Open strProvider

	' Updated query to include total sales count for percentage calculation
	sqlWeeklyCC="select sales.ctype, salesman_type, tier, sales.sperson, efname + ' ' + elname as empname, count(*) as cnt, sum(amtg) as total, case when maxteammembers.teamid "
	sqlWeeklyCC=sqlWeeklyCC & "is null then 0 else maxteammembers.teamid end as team, case when description is null then 'noteam' else description end as teamname,case when "
	sqlWeeklyCC=sqlWeeklyCC & "teamtotal is null then 0 else teamtotal end as teamtotal, case when teamcnt is null then 0 else teamcnt end as teamcnt "
	sqlWeeklyCC=sqlWeeklyCC & ", sc.ttlcnt "
	sqlWeeklyCC=sqlWeeklyCC & "from sales "
	sqlWeeklyCC=sqlWeeklyCC & "inner join employees on pk_empid=sperson left join maxteammembers on maxteammembers.empid=sperson "
	sqlWeeklyCC=sqlWeeklyCC & "left join maxteams on pk_teamid=teamid "
	sqlWeeklyCC=sqlWeeklyCC & "left join (select sperson, count(*) ttlcnt from sales where stime between '" & startdate & "' and '" & enddate & "' group by sperson) sc on sales.sperson=sc.sperson "
	sqlWeeklyCC=sqlWeeklyCC & "left join (select teamid, sum(amtg) teamtotal, count(*) teamcnt from sales inner join maxteammembers on empid=sperson "
	sqlWeeklyCC=sqlWeeklyCC & "inner join maxteams on pk_teamid=teamid "
	sqlWeeklyCC=sqlWeeklyCC & "where stime between '" & startdate & "' and '" & enddate & "' and dmethod='C' group by teamid ) tt on tt.teamid=maxteammembers.teamid where dmethod='C' and stime "
	sqlWeeklyCC=sqlWeeklyCC & "between '" & startdate & "' and '" & enddate & "' and caid not like 'KFCC%' group by ctype, salesman_type, tier, tt.teamtotal, tt.teamcnt, maxteammembers.teamid, description, "
	sqlWeeklyCC=sqlWeeklyCC & "sales.sperson, sc.ttlcnt, efname, elname order by tier, total desc, cnt desc "
	
	'Response.Write sqlWeeklyCC
	
	set rsWeeklyCC=objconn.Execute(sqlWeeklyCC)
	
	if not rsWeeklyCC.eof and not rsWeeklyCC.bof then
		rcount=1
		rsWeeklyCC.movefirst
		Response.Write "<DIV align=center>"
		Response.Write "<TABLE border=1 bordercolor=black bgcolor=white>"
		Response.Write "<TR bgcolor=black>"
		Response.Write "<TD colspan=8><STRONG><FONT color=yellow face=Verdana>Credit Card Sales between " & startdate & " and " & enddate & "</FONT></STRONG></TD>"
		Response.Write "</TR>"
		Response.Write "<TR bgcolor=black>"
		Response.Write "<TD><STRONG><FONT color=yellow face=Verdana>Rank</FONT></STRONG></TD>"
		Response.Write "<TD><STRONG><FONT color=yellow face=Verdana>Emp ID</FONT></STRONG></TD>"
		Response.Write "<TD><STRONG><FONT color=yellow face=Verdana>Employee Name</FONT></STRONG></TD>"
		Response.Write "<TD><STRONG><FONT color=yellow face=Verdana>Type</FONT></STRONG></TD>"
		Response.Write "<TD><STRONG><FONT color=yellow face=Verdana>Count</FONT></STRONG></TD>"
		Response.Write "<TD><STRONG><FONT color=yellow face=Verdana>% CC</FONT></STRONG></TD>"
		Response.Write "<TD><STRONG><FONT color=yellow face=Verdana>Average</FONT></STRONG></TD>"
		Response.Write "<TD><STRONG><FONT color=yellow face=Verdana>Total</FONT></STRONG></TD>"
		Response.Write "</TR>"
		
		dim currentEmpId, empBusCount, empBusTotal, empResCount, empResTotal, empTotalSales
		currentEmpId = ""
		empBusCount = 0
		empBusTotal = 0
		empResCount = 0
		empResTotal = 0
		empTotalSales = 0
		
		do until rsWeeklyCC.eof
			if tier="" or (tier<>"" and tier <> rsWeeklyCC.fields("tier")) then
				Response.Write "<TR bgcolor=black><TD colspan=8><STRONG><FONT color=yellow face=Verdana>Tier #" & rsWeeklyCC.fields("tier") & "</FONT></STRONG></TD></TR>"
				tier=rsWeeklyCC.fields("tier")
				rcount=1  ' Reset rank for new tier
			end if	
			if trim(rsWeeklyCC.fields("teamname")) <> "noteam" and teamname<> trim(rsWeeklyCC.fields("teamname")) then
				Response.Write "<TR bgcolor=black><TD colspan=8><STRONG><FONT color=yellow face=Verdana>Team " & rsWeeklyCC.fields("teamname") & "</FONT></STRONG></TD></TR>"
				teamname=trim(rsWeeklyCC.fields("teamname"))
				cntteam=0
				totalteam=0
			end if
			teamname=trim(rsWeeklyCC.fields("teamname"))
			
			' Check if we're on a new employee
			if currentEmpId <> rsWeeklyCC.fields("sperson") then
				' Output previous employee summary if we had one
				if currentEmpId <> "" then
					' Output employee summary row
					Response.Write "<TR bgcolor=#E0E0E0>"
					Response.Write "<TD colspan=4 align=right><FONT size=2 face=Verdana><STRONG>Employee Total</STRONG></FONT></TD>"
					Response.Write "<TD><FONT size=2 face=Verdana>B:" & empBusCount & " R:" & empResCount & "</FONT></TD>"
					
					' Calculate and display percentage
					dim empCCPercent
					if empTotalSales > 0 then
						empCCPercent = (empBusCount + empResCount) * 100.0 / empTotalSales
					else
						empCCPercent = 0
					end if
					Response.Write "<TD><FONT size=2 face=Verdana>" & formatnumber(empCCPercent,1) & "%</FONT></TD>"
					
					' Calculate and display average
					dim empAverage
					if (empBusCount + empResCount) > 0 then
						empAverage = (empBusTotal + empResTotal) / (empBusCount + empResCount)
					else
						empAverage = 0
					end if
					Response.Write "<TD><FONT size=2 face=Verdana>$" & formatnumber(empAverage,2) & "</FONT></TD>"
					
					Response.Write "<TD align=right><FONT size=2 face=Verdana><STRONG>$" & formatnumber(empBusTotal + empResTotal,0) & "</STRONG></FONT></TD>"
					Response.Write "</TR>"
				end if
				
				' Reset for new employee
				currentEmpId = rsWeeklyCC.fields("sperson")
				empBusCount = 0
				empBusTotal = 0
				empResCount = 0
				empResTotal = 0
				empTotalSales = rsWeeklyCC.fields("ttlcnt")
			end if
			
			Response.Write "<TR bgcolor=white>"
			Response.Write "<TD>"
			Response.Write "<FONT size=2 face=Verdana><STRONG>#" & rcount & "</STRONG></FONT>"
			Response.Write "</TD>"
			Response.Write "<TD>"
			Response.Write "<FONT size=2 face=Verdana><STRONG>" & rsWeeklyCC.fields("sperson") & "</STRONG></FONT>"
			Response.Write "</TD>"
			Response.Write "<TD>"
			Response.Write "<FONT size=2 face=Verdana><STRONG>" & rsWeeklyCC.fields("empname") & "</STRONG></FONT>"
			Response.Write "</TD>"
			Response.Write "<TD align=center>"
			Response.Write "<FONT size=2 face=Verdana><STRONG>" & rsWeeklyCC.fields("ctype") & "</STRONG></FONT>"
			Response.Write "</TD>"
			Response.Write "<TD align=right>"
			Response.Write "<FONT size=2 face=Verdana><STRONG>" & rsWeeklyCC.fields("cnt") & "</STRONG></FONT>"
			Response.Write "</TD>"
			
			' Calculate and display CC percentage
			dim ccPercent
			if rsWeeklyCC.fields("ttlcnt") > 0 then
				ccPercent = rsWeeklyCC.fields("cnt") * 100.0 / rsWeeklyCC.fields("ttlcnt")
			else
				ccPercent = 0
			end if
			Response.Write "<TD align=right>"
			Response.Write "<FONT size=2 face=Verdana><STRONG>" & formatnumber(ccPercent,1) & "%</STRONG></FONT>"
			Response.Write "</TD>"
			
			' Calculate and display average
			dim avgSale
			if rsWeeklyCC.fields("cnt") > 0 then
				avgSale = rsWeeklyCC.fields("total") / rsWeeklyCC.fields("cnt")
			else
				avgSale = 0
			end if
			Response.Write "<TD align=right>"
			Response.Write "<FONT size=2 face=Verdana><STRONG>$" & formatnumber(avgSale,2) & "</STRONG></FONT>"
			Response.Write "</TD>"
			
			Response.Write "<TD align=right>"
			Response.Write "<FONT size=2 face=Verdana><STRONG>$" & formatnumber(rsWeeklyCC.fields("total"),0) & "</STRONG></FONT>"
			Response.Write "</TD>"
			Response.Write "</TR>"
			
			' Accumulate bus/res totals
			if rsWeeklyCC.fields("ctype") = "B" then
				empBusCount = empBusCount + rsWeeklyCC.fields("cnt")
				empBusTotal = empBusTotal + rsWeeklyCC.fields("total")
			else
				empResCount = empResCount + rsWeeklyCC.fields("cnt")
				empResTotal = empResTotal + rsWeeklyCC.fields("total")
			end if
			
			cntteam=cntteam + rsWeeklyCC.fields("cnt")
			totalteam=totalteam + rsWeeklyCC.fields("total")
			cnttier=cnttier + rsWeeklyCC.fields("cnt")
			totaltier=totaltier + rsWeeklyCC.fields("total")
			cntgrand=cntgrand + rsWeeklyCC.fields("cnt")
			totalgrand=totalgrand + rsWeeklyCC.fields("total")
			
			rcount=rcount+1
			nextteamname=""
			rsWeeklyCC.movenext
			if not rsWeeklyCC.eof then
				nextteamname=trim(rsWeeklyCC.fields("teamname"))
			end if
			
			if nextteamname <> teamname and trim(teamname) <> "noteam" then
				' Output last employee summary
				if currentEmpId <> "" then
					Response.Write "<TR bgcolor=#E0E0E0>"
					Response.Write "<TD colspan=4 align=right><FONT size=2 face=Verdana><STRONG>Employee Total</STRONG></FONT></TD>"
					Response.Write "<TD><FONT size=2 face=Verdana>B:" & empBusCount & " R:" & empResCount & "</FONT></TD>"
					
					' Calculate and display percentage
					if empTotalSales > 0 then
						empCCPercent = (empBusCount + empResCount) * 100.0 / empTotalSales
					else
						empCCPercent = 0
					end if
					Response.Write "<TD><FONT size=2 face=Verdana>" & formatnumber(empCCPercent,1) & "%</FONT></TD>"
					
					' Calculate and display average
					if (empBusCount + empResCount) > 0 then
						empAverage = (empBusTotal + empResTotal) / (empBusCount + empResCount)
					else
						empAverage = 0
					end if
					Response.Write "<TD><FONT size=2 face=Verdana>$" & formatnumber(empAverage,2) & "</FONT></TD>"
					
					Response.Write "<TD align=right><FONT size=2 face=Verdana><STRONG>$" & formatnumber(empBusTotal + empResTotal,0) & "</STRONG></FONT></TD>"
					Response.Write "</TR>"
					currentEmpId = ""
				end if
				
				Response.Write "<TR bgcolor=gray>"
				Response.Write "<TD colspan=5 align=right><FONT color=yellow face=Verdana><STRONG>Team " & teamname & " Total</STRONG></FONT></TD>"
				Response.Write "<TD colspan=2 align=right><FONT color=yellow face=Verdana><STRONG>" & cntteam & "</STRONG></FONT></TD>"
				Response.Write "<TD align=right><FONT color=yellow face=Verdana><STRONG>$" & formatnumber(totalteam,0) & "</STRONG></FONT></TD>"
				Response.Write "</TR>"
			end if
			
			nexttier=""
			if not rsWeeklyCC.eof then
				nexttier = rsWeeklyCC.fields("tier")
			end if	
			if nexttier <> tier then
				' Output last employee summary for tier
				if currentEmpId <> "" then
					Response.Write "<TR bgcolor=#E0E0E0>"
					Response.Write "<TD colspan=4 align=right><FONT size=2 face=Verdana><STRONG>Employee Total</STRONG></FONT></TD>"
					Response.Write "<TD><FONT size=2 face=Verdana>B:" & empBusCount & " R:" & empResCount & "</FONT></TD>"
					
					' Calculate and display percentage
					if empTotalSales > 0 then
						empCCPercent = (empBusCount + empResCount) * 100.0 / empTotalSales
					else
						empCCPercent = 0
					end if
					Response.Write "<TD><FONT size=2 face=Verdana>" & formatnumber(empCCPercent,1) & "%</FONT></TD>"
					
					' Calculate and display average
					if (empBusCount + empResCount) > 0 then
						empAverage = (empBusTotal + empResTotal) / (empBusCount + empResCount)
					else
						empAverage = 0
					end if
					Response.Write "<TD><FONT size=2 face=Verdana>$" & formatnumber(empAverage,2) & "</FONT></TD>"
					
					Response.Write "<TD align=right><FONT size=2 face=Verdana><STRONG>$" & formatnumber(empBusTotal + empResTotal,0) & "</STRONG></FONT></TD>"
					Response.Write "</TR>"
					currentEmpId = ""
				end if
				
				Response.Write "<TR bgcolor=gray>"
				Response.Write "<TD colspan=5 align=right><FONT color=yellow face=Verdana><STRONG>Tier " & tier & " Total</STRONG></FONT></TD>"
				Response.Write "<TD colspan=2 align=right><FONT color=yellow face=Verdana><STRONG>" & cnttier & "</STRONG></FONT></TD>"
				Response.Write "<TD align=right><FONT color=yellow face=Verdana><STRONG>$" & formatnumber(totaltier,0) & "</STRONG></FONT></TD>"
				Response.Write "</TR>"
				cnttier=0
				totaltier=0
			end if		
		loop
		
		' Output final employee summary
		if currentEmpId <> "" then
			Response.Write "<TR bgcolor=#E0E0E0>"
			Response.Write "<TD colspan=4 align=right><FONT size=2 face=Verdana><STRONG>Employee Total</STRONG></FONT></TD>"
			Response.Write "<TD><FONT size=2 face=Verdana>B:" & empBusCount & " R:" & empResCount & "</FONT></TD>"
			
			' Calculate and display percentage
			if empTotalSales > 0 then
				empCCPercent = (empBusCount + empResCount) * 100.0 / empTotalSales
			else
				empCCPercent = 0
			end if
			Response.Write "<TD><FONT size=2 face=Verdana>" & formatnumber(empCCPercent,1) & "%</FONT></TD>"
			
			' Calculate and display average
			if (empBusCount + empResCount) > 0 then
				empAverage = (empBusTotal + empResTotal) / (empBusCount + empResCount)
			else
				empAverage = 0
			end if
			Response.Write "<TD><FONT size=2 face=Verdana>$" & formatnumber(empAverage,2) & "</FONT></TD>"
			
			Response.Write "<TD align=right><FONT size=2 face=Verdana><STRONG>$" & formatnumber(empBusTotal + empResTotal,0) & "</STRONG></FONT></TD>"
			Response.Write "</TR>"
		end if
		
		Response.Write "<TR bgcolor=gray>"
		Response.Write "<TD colspan=5 align=right><FONT color=yellow face=Verdana><STRONG>Grand Total</STRONG></FONT></TD>"
		Response.Write "<TD colspan=2 align=right><FONT color=yellow face=Verdana><STRONG>" & cntgrand & "</STRONG></FONT></TD>"
		Response.Write "<TD align=right><FONT color=yellow face=Verdana><STRONG>$" & formatnumber(totalgrand,0) & "</STRONG></FONT></TD>"
		Response.Write "</TR>"
		Response.Write "</TABLE>"
		Response.Write "</DIV>"
	else
		Response.Write "<DIV align=center>"
		Response.Write "<FONT face=Verdana>No Records Found</FONT>"
		Response.Write "</DIV>"
	end if	
	
	rsWeeklyCC.close
	objconn.close
%>

</BODY>
</HTML>