from backend.Quant.backtest import moving_average_strategy, print_portfolio,price

stock = input("Input Stock Name: ")
shortWindow = int(input("Input Short Window: "))
longWindow = int(input("Input Long Window: "))
startDay = input("Input Start Day: ")
endDay = input("Input End Day: ")

data = price(stock, startDay,endDay)
portfolio = moving_average_strategy(price, shortWindow, longWindow,)

print_portfolio(portfolio)
