.PHONY: build test demo grafico serve assets check clean
build:
	./bin/ara1421 --version
test:
	node --test tests/*.test.ts
demo:
	./bin/ara1421 demo
grafico:
	./bin/ara1421 grafico assets/grafico.svg
serve:
	./bin/ara1421 serve
assets:
	python3 tools/make_assets.py
check: test
	./bin/ara1421 grafico /tmp/ara1421-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1421-grafico-check.svg
	./bin/ara1421 demo > /dev/null
	./bin/ara1421 design exemplo/cubesat.json > /dev/null
clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
